<?php

require_once __DIR__ . '/../config/database.php';

class ListController {
    private $db;

    public function __construct() {
        $this->db = new Database();
    }

    public function getAllLists() {
        try {
            $pdo = $this->db->connect();
            $stmt = $pdo->query("SELECT * FROM lists ORDER BY created_at DESC");
            $lists = $stmt->fetchAll();

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $lists]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function getList($id) {
        try {
            $pdo = $this->db->connect();
            $stmt = $pdo->prepare("SELECT * FROM lists WHERE id = ?");
            $stmt->execute([$id]);
            $list = $stmt->fetch();

            if (!$list) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'List not found']);
                return;
            }

            $stmt = $pdo->prepare("SELECT * FROM list_items WHERE list_id = ? ORDER BY position ASC");
            $stmt->execute([$id]);
            $items = $stmt->fetchAll();

            $list['items'] = $items;

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $list]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function createList() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);

            if (!isset($input['name']) || empty(trim($input['name']))) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Name is required']);
                return;
            }

            $pdo = $this->db->connect();
            $stmt = $pdo->prepare("INSERT INTO lists (name, description) VALUES (?, ?)");
            $stmt->execute([
                trim($input['name']),
                isset($input['description']) ? trim($input['description']) : null
            ]);

            $listId = $pdo->lastInsertId();

            $stmt = $pdo->prepare("SELECT * FROM lists WHERE id = ?");
            $stmt->execute([$listId]);
            $list = $stmt->fetch();

            http_response_code(201);
            echo json_encode(['success' => true, 'data' => $list]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function deleteList($id) {
        try {
            $pdo = $this->db->connect();

            $stmt = $pdo->prepare("SELECT * FROM lists WHERE id = ?");
            $stmt->execute([$id]);
            if (!$stmt->fetch()) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'List not found']);
                return;
            }

            $stmt = $pdo->prepare("DELETE FROM lists WHERE id = ?");
            $stmt->execute([$id]);

            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'List deleted successfully']);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
}