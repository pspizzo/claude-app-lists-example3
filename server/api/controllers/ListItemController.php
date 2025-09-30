<?php

require_once __DIR__ . '/../config/database.php';

class ListItemController {
    private $db;

    public function __construct() {
        $this->db = new Database();
    }

    public function getListItems($listId) {
        try {
            $pdo = $this->db->connect();

            $stmt = $pdo->prepare("SELECT * FROM lists WHERE id = ?");
            $stmt->execute([$listId]);
            if (!$stmt->fetch()) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'List not found']);
                return;
            }

            $stmt = $pdo->prepare("SELECT * FROM list_items WHERE list_id = ? ORDER BY position ASC");
            $stmt->execute([$listId]);
            $items = $stmt->fetchAll();

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $items]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function addItem($listId) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);

            if (!isset($input['content']) || empty(trim($input['content']))) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Content is required']);
                return;
            }

            $pdo = $this->db->connect();

            $stmt = $pdo->prepare("SELECT * FROM lists WHERE id = ?");
            $stmt->execute([$listId]);
            if (!$stmt->fetch()) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'List not found']);
                return;
            }

            $stmt = $pdo->prepare("SELECT MAX(position) as max_position FROM list_items WHERE list_id = ?");
            $stmt->execute([$listId]);
            $result = $stmt->fetch();
            $nextPosition = ($result['max_position'] ?? 0) + 1;

            $stmt = $pdo->prepare("INSERT INTO list_items (list_id, content, position) VALUES (?, ?, ?)");
            $stmt->execute([$listId, trim($input['content']), $nextPosition]);

            $itemId = $pdo->lastInsertId();

            $stmt = $pdo->prepare("SELECT * FROM list_items WHERE id = ?");
            $stmt->execute([$itemId]);
            $item = $stmt->fetch();

            http_response_code(201);
            echo json_encode(['success' => true, 'data' => $item]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function deleteItem($listId, $itemId) {
        try {
            $pdo = $this->db->connect();

            $stmt = $pdo->prepare("SELECT * FROM list_items WHERE id = ? AND list_id = ?");
            $stmt->execute([$itemId, $listId]);
            $item = $stmt->fetch();

            if (!$item) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Item not found']);
                return;
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare("DELETE FROM list_items WHERE id = ?");
            $stmt->execute([$itemId]);

            $stmt = $pdo->prepare("UPDATE list_items SET position = position - 1 WHERE list_id = ? AND position > ?");
            $stmt->execute([$listId, $item['position']]);

            $pdo->commit();

            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Item deleted successfully']);
        } catch (Exception $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollback();
            }
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function reorderItems($listId) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);

            if (!isset($input['item_orders']) || !is_array($input['item_orders'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'item_orders array is required']);
                return;
            }

            $pdo = $this->db->connect();

            $stmt = $pdo->prepare("SELECT * FROM lists WHERE id = ?");
            $stmt->execute([$listId]);
            if (!$stmt->fetch()) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'List not found']);
                return;
            }

            $pdo->beginTransaction();

            foreach ($input['item_orders'] as $order) {
                if (!isset($order['id']) || !isset($order['position'])) {
                    $pdo->rollback();
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => 'Each item must have id and position']);
                    return;
                }

                $stmt = $pdo->prepare("UPDATE list_items SET position = ? WHERE id = ? AND list_id = ?");
                $stmt->execute([$order['position'], $order['id'], $listId]);
            }

            $pdo->commit();

            $stmt = $pdo->prepare("SELECT * FROM list_items WHERE list_id = ? ORDER BY position ASC");
            $stmt->execute([$listId]);
            $items = $stmt->fetchAll();

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $items]);
        } catch (Exception $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollback();
            }
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
}