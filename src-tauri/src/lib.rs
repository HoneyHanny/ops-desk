// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod database;

use database::migration::get_migrations;
use std::fs;
use std::path::PathBuf;

#[tauri::command]
fn get_store_value(key: String) -> Result<Option<String>, String> {
    let store_path = get_store_path()?;
    
    if !store_path.exists() {
        return Ok(None);
    }
    
    let content = fs::read_to_string(&store_path)
        .map_err(|e| e.to_string())?;
    
    let store: serde_json::Value = serde_json::from_str(&content)
        .map_err(|e| e.to_string())?;
    
    Ok(store.get(&key).and_then(|v| v.as_str()).map(String::from))
}

#[tauri::command]
fn set_store_value(key: String, value: String) -> Result<(), String> {
    let store_path = get_store_path()?;
    let store_dir = store_path.parent()
        .ok_or_else(|| "Invalid store path".to_string())?;
    
    fs::create_dir_all(store_dir)
        .map_err(|e| e.to_string())?;
    
    let mut store: serde_json::Value = if store_path.exists() {
        let content = fs::read_to_string(&store_path)
            .map_err(|e| e.to_string())?;
        serde_json::from_str(&content)
            .map_err(|e| e.to_string())?
    } else {
        serde_json::json!({})
    };
    
    store[&key] = serde_json::Value::String(value);
    
    let content = serde_json::to_string_pretty(&store)
        .map_err(|e| e.to_string())?;
    
    fs::write(&store_path, content)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn remove_store_value(key: String) -> Result<(), String> {
    let store_path = get_store_path()?;
    
    if !store_path.exists() {
        return Ok(());
    }
    
    let content = fs::read_to_string(&store_path)
        .map_err(|e| e.to_string())?;
    
    let mut store: serde_json::Value = serde_json::from_str(&content)
        .map_err(|e| e.to_string())?;
    
    if let Some(obj) = store.as_object_mut() {
        obj.remove(&key);
    }
    
    let content = serde_json::to_string_pretty(&store)
        .map_err(|e| e.to_string())?;
    
    fs::write(&store_path, content)
        .map_err(|e| e.to_string())
}

fn get_store_path() -> Result<PathBuf, String> {
    let home_dir = std::env::var("LOCALAPPDATA")
        .or_else(|_| std::env::var("HOME"))
        .map_err(|_| "Could not determine home directory".to_string())?;
    
    Ok(PathBuf::from(home_dir)
        .join("ops-desk")
        .join("app_store.json"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_sql::Builder::default()
            .add_migrations("sqlite:ops_desk.db", get_migrations()).build())
        .invoke_handler(tauri::generate_handler![get_store_value, set_store_value, remove_store_value])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
