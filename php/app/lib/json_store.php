<?php
/**
 * Fichiers de données JSON de storage/ (clients, certificats, prospects, modèles, envois, statuts).
 *
 * Écriture sûre :
 *  - verrou exclusif sur un fichier « .lock » à part (deux enregistrements simultanés ne s'écrasent pas) ;
 *  - le nouveau contenu est écrit dans un fichier temporaire, vérifié, puis mis à la place de l'ancien
 *    (rename) : une coupure, un disque plein ou un quota dépassé ne laisse jamais un fichier vide ;
 *  - un fichier existant illisible (JSON abîmé) n'est jamais remplacé par une liste vide : l'écriture
 *    est refusée et l'événement « storage_corrupt » est journalisé ;
 *  - la version précédente est gardée dans « <fichier>.bak ».
 */

/**
 * Contenu décodé du fichier : [] s'il n'existe pas ou est vide, null s'il est illisible.
 * Lecture sans verrou : grâce au rename, on lit toujours une version complète.
 */
function json_store_read(string $file): ?array
{
    if (!is_file($file)) return [];
    $raw = @file_get_contents($file);
    if ($raw === false) return null;
    if (trim($raw) === '') return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : null;
}

/**
 * Lit, modifie et réécrit le fichier sous verrou.
 * $fn reçoit le contenu (tableau, [] au départ) et retourne [nouveau contenu, résultat].
 * @return array{0: bool, 1: mixed} [succès, résultat de $fn]
 */
function json_store_update(string $file, callable $fn): array
{
    $dir = dirname($file);
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return [false, null];
    $lock = @fopen($file . '.lock', 'c');
    if ($lock === false) return [false, null];
    try {
        if (!flock($lock, LOCK_EX)) return [false, null];
        $data = json_store_read($file);
        if ($data === null) {
            if (function_exists('security_log')) security_log('storage_corrupt', ['outcome' => 'error', 'file' => basename($file)]);
            error_log('Fichier de données illisible, écriture refusée : ' . basename($file));
            return [false, null];
        }
        [$data, $result] = $fn($data);
        $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($json === false) return [false, null];

        $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
        $written = @file_put_contents($tmp, $json);
        if ($written !== strlen($json)) {
            @unlink($tmp);
            return [false, null];
        }
        @chmod($tmp, 0600);
        if (is_file($file)) {
            @copy($file, $file . '.bak');
            @chmod($file . '.bak', 0600);
        }
        if (!@rename($tmp, $file)) {
            @unlink($tmp);
            return [false, null];
        }
        return [true, $result];
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}
