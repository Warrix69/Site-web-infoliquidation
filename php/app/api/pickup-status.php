<?php
/**
 * /api/pickup-status — statut des ramassages (« confirmé », « complété »…) choisi dans l'admin.
 * Google Calendar n'a pas de statut « complété » : le choix de l'équipe est gardé ici,
 * dans storage/pickup_status.json (0600), partagé par tous les appareils.
 *
 * GET  → { statuses: { <id d'événement Google>: "confirmed" | "pending" | "completed" } }
 * POST { id, status } → { ok }
 */

require_once dirname(__DIR__) . '/lib/admin_auth.php';
require_once dirname(__DIR__) . '/lib/validation.php';

admin_require_api();

const PICKUP_STATUSES = ['confirmed', 'pending', 'completed'];
const PICKUP_STATUS_KEEP = 5000;

function pickup_status_file(): string
{
    $base = defined('STORAGE_DIR') ? STORAGE_DIR : dirname(__DIR__, 2) . '/storage';
    return $base . '/pickup_status.json';
}

function pickup_status_read(): array
{
    $d = json_store_read(pickup_status_file());
    return is_array($d['statuses'] ?? null) ? $d['statuses'] : [];
}

$method = request_method();
if ($method === 'GET') json_response(['statuses' => (object) pickup_status_read()]);
if ($method !== 'POST') {
    header('Allow: GET, POST');
    json_response(['error' => 'Méthode non permise'], 405);
}

$input = read_json_input();
if (!$input['ok']) json_response(['error' => 'Requête invalide'], !empty($input['tooLarge']) ? 413 : 400);
$b = json_decode((string) json_encode($input['value']), true);
$id = is_array($b) && is_string($b['id'] ?? null) ? $b['id'] : '';
$status = is_array($b) && is_string($b['status'] ?? null) ? $b['status'] : '';
// Identifiants d'événements Google : lettres, chiffres, _ @ -
if (!preg_match('/^[A-Za-z0-9_@\-]{1,200}$/D', $id) || !in_array($status, PICKUP_STATUSES, true)) {
    json_response(['error' => 'Requête invalide'], 400);
}

[$ok] = json_store_update(pickup_status_file(), function (array $d) use ($id, $status) {
    $list = is_array($d['statuses'] ?? null) ? $d['statuses'] : [];
    unset($list[$id]);
    $list[$id] = $status;                                   // le plus récent à la fin
    if (count($list) > PICKUP_STATUS_KEEP) $list = array_slice($list, -PICKUP_STATUS_KEEP, null, true);
    return [['statuses' => (object) $list], null];
});
if (!$ok) json_response(['error' => 'Enregistrement impossible'], 500);
security_log('pickup_status', ['outcome' => 'success']);
json_response(['ok' => true]);
