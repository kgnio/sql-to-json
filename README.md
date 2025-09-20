# SQL to JSON Converter

This tool reads one or more `.sql` files containing `INSERT` statements and converts each table into a separate JSON file. All rows for tables sharing the same name are merged into a single output file. It also supports custom column renaming on a per-table or global basis.

## 🚀 Features

- Batch processing of multiple `.sql` files from an `input/` directory
- Generates one JSON file per table name in the `output/` directory
- Merges all `INSERT` blocks for tables with the same name
- Automatically corrects common Turkish character encoding issues (mojibake)
- Cleans up in-value escape sequences (`\r`, `\n`, `\t`, etc.)
- Supports column renaming via a configurable `columnMap` object

## 📁 Directory Structure

```
sql-to-json/
├── input/           # Place your .sql files here
├── output/          # JSON output files will be generated here
├── index.js         # Main conversion script
└── README.md        # You are here
```

## ⚙️ Installation

1. Ensure you have **Node.js (v14+)** installed.
2. Clone or download this repository.
3. (Optional) Initialize a `package.json` if you haven’t already:
   ```bash
   npm init -y
   ```

_No external dependencies are required._

## 📑 Usage

1. Copy all your `.sql` dump files into the `input/` folder.
2. If you want to rename columns, edit the `columnMap` object in `index.js`:
   ```js
   const columnMap = {
     // Global renames for every table
     _global: {
       'satisTarihi': 'saleDate',
     },
     // Table-specific renames
     dispencer: {
       'musteri': 'customer',
       'aciklama': 'notes'
     },
   };
   ```
3. Run the script:
   ```bash
   node index.js
   ```
4. After completion, JSON files named `<tableName>.json` will appear in the `output/` folder.

Each JSON file contains an array of objects, where keys are either original column names or their mapped names.

## 🔧 Column Mapping (`columnMap`)

- **_global**: Applies to all tables when no table-specific mapping is defined.
- **tableName**: Applies only to that table.
- Mappings are applied in this order: table-specific first, then global, otherwise the original column name is used.

### Example

```js
const columnMap = {
  _global: {
    'satisTarihi': 'saleDate',
    'musteri': 'customer'
  },
  arizaDok: {
    'arizadetay': 'faultDetail',
    'anahtarsozcuk': 'keywords'
  }
};
```

## ❓ Troubleshooting

- **Encoding issues**: If you see garbled Turkish characters, ensure your `.sql` files are UTF-8 encoded, or adjust the `fs.createReadStream` encoding setting to match your file’s encoding (e.g., `latin1`).
- **Empty output**: Verify that your SQL dumps contain `INSERT INTO` statements and that the script is pointed at the correct `input/` directory.

---

Feel free to customize and extend this script to fit your workflow! Happy converting.  
