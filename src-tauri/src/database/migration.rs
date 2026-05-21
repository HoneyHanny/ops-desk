use tauri_plugin_sql::{Migration, MigrationKind};

pub fn get_migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "create_boards_and_tasks_tables",
            sql: include_str!("../../migrations/001_create_boards_tasks_tables.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "create_storage_table",
            sql: include_str!("../../migrations/002_create_storage_table.sql"),
            kind: MigrationKind::Up,
        },
    ]
}