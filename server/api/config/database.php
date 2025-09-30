<?php

class Database {
    private $host = 'db';
    private $database = 'list_manager';
    private $username = 'listuser';
    private $password = 'listpass';
    private $charset = 'utf8mb4';
    private $pdo;

    public function __construct($host = null, $database = null, $username = null, $password = null) {
        if ($host) $this->host = $host;
        if ($database) $this->database = $database;
        if ($username) $this->username = $username;
        if ($password !== null) $this->password = $password;
    }

    public function connect() {
        if ($this->pdo === null) {
            $dsn = "mysql:host={$this->host};dbname={$this->database};charset={$this->charset}";

            try {
                $this->pdo = new PDO($dsn, $this->username, $this->password, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]);
            } catch (PDOException $e) {
                throw new Exception("Connection failed: " . $e->getMessage());
            }
        }

        return $this->pdo;
    }

    public function disconnect() {
        $this->pdo = null;
    }
}
