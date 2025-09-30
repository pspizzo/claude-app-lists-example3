-- Sample data for testing
USE list_manager;

-- Insert sample lists
INSERT INTO lists (name, description) VALUES
('Shopping List', 'Weekly grocery shopping'),
('Todo List', 'Things to do this week'),
('Books to Read', 'Reading list for this year');

-- Insert sample list items
INSERT INTO list_items (list_id, content, position) VALUES
-- Shopping List items
(1, 'Milk', 1),
(1, 'Bread', 2),
(1, 'Eggs', 3),
(1, 'Apples', 4),

-- Todo List items
(2, 'Finish project report', 1),
(2, 'Call dentist', 2),
(2, 'Buy birthday gift', 3),

-- Books to Read items
(3, 'The Pragmatic Programmer', 1),
(3, 'Clean Code', 2),
(3, 'Design Patterns', 3);