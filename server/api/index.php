<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/controllers/ListController.php';
require_once __DIR__ . '/controllers/ListItemController.php';

function parseUrl() {
    $requestUri = $_SERVER['REQUEST_URI'];
    $scriptName = $_SERVER['SCRIPT_NAME'];
    $basePath = dirname($scriptName);

    if ($basePath !== '/') {
        $path = substr($requestUri, strlen($basePath));
    } else {
        $path = $requestUri;
    }

    $path = parse_url($path, PHP_URL_PATH);
    $path = trim($path, '/');

    return $path ? explode('/', $path) : [];
}

function sendError($code, $message) {
    http_response_code($code);
    echo json_encode(['success' => false, 'error' => $message]);
    exit();
}

try {
    $method = $_SERVER['REQUEST_METHOD'];
    $pathParts = parseUrl();

    if (empty($pathParts)) {
        sendError(404, 'API endpoint not found');
    }

    // When deployed to /api, the first path part will be the resource (lists, etc.)
    // When testing locally with /api prefix, skip the 'api' part
    if ($pathParts[0] === 'api') {
        array_shift($pathParts);
        if (empty($pathParts)) {
            sendError(404, 'Resource not specified');
        }
    }

    if (!isset($pathParts[0])) {
        sendError(404, 'Resource not specified');
    }

    $resource = $pathParts[0];

    switch ($resource) {
        case 'lists':
            $listController = new ListController();

            if ($method === 'GET') {
                if (isset($pathParts[1])) {
                    $listId = (int)$pathParts[1];

                    if (isset($pathParts[2]) && $pathParts[2] === 'items') {
                        $itemController = new ListItemController();
                        $itemController->getListItems($listId);
                    } else {
                        $listController->getList($listId);
                    }
                } else {
                    $listController->getAllLists();
                }
            } elseif ($method === 'POST') {
                if (isset($pathParts[1])) {
                    $listId = (int)$pathParts[1];

                    if (isset($pathParts[2])) {
                        $itemController = new ListItemController();

                        if ($pathParts[2] === 'items') {
                            if (isset($pathParts[3]) && $pathParts[3] === 'reorder') {
                                $itemController->reorderItems($listId);
                            } else {
                                $itemController->addItem($listId);
                            }
                        } else {
                            sendError(404, 'Endpoint not found');
                        }
                    } else {
                        sendError(404, 'Endpoint not found');
                    }
                } else {
                    $listController->createList();
                }
            } elseif ($method === 'DELETE') {
                if (isset($pathParts[1])) {
                    $listId = (int)$pathParts[1];

                    if (isset($pathParts[2]) && $pathParts[2] === 'items' && isset($pathParts[3])) {
                        $itemId = (int)$pathParts[3];
                        $itemController = new ListItemController();
                        $itemController->deleteItem($listId, $itemId);
                    } else {
                        $listController->deleteList($listId);
                    }
                } else {
                    sendError(400, 'List ID required for deletion');
                }
            } else {
                sendError(405, 'Method not allowed');
            }
            break;

        default:
            sendError(404, 'Resource not found');
    }

} catch (Exception $e) {
    sendError(500, 'Internal server error: ' . $e->getMessage());
}