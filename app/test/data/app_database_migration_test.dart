import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

import 'package:billket/data/app_database.dart';

void main() {
  setUpAll(sqfliteFfiInit);

  test('version 1 databases migrate missing business, cheque, and bank fields', () async {
    final directory = await Directory.systemTemp.createTemp('billket-db-migration-');
    final path = '${directory.path}${Platform.pathSeparator}legacy.db';
    Database? upgraded;

    try {
      final legacy = await databaseFactoryFfi.openDatabase(
        path,
        options: OpenDatabaseOptions(
          version: 1,
          onCreate: (db, _) async {
            await db.execute('CREATE TABLE businesses (id INTEGER PRIMARY KEY, name TEXT)');
            await db.execute('CREATE TABLE bank_accounts (id INTEGER PRIMARY KEY)');
          },
        ),
      );
      await legacy.close();

      upgraded = await databaseFactoryFfi.openDatabase(
        path,
        options: OpenDatabaseOptions(
          version: 1,
          onOpen: AppDatabase.instance.migrateForTesting,
        ),
      );

      final businessColumns = await upgraded.rawQuery('PRAGMA table_info(businesses)');
      final bankColumns = await upgraded.rawQuery('PRAGMA table_info(bank_accounts)');
      final chequeTables = await upgraded.rawQuery(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'cheques'",
      );

      expect(businessColumns.any((column) => column['name'] == 'upi_id'), isTrue);
      expect(bankColumns.any((column) => column['name'] == 'ifsc'), isTrue);
      expect(bankColumns.any((column) => column['name'] == 'account_type'), isTrue);
      expect(chequeTables, hasLength(1));
    } finally {
      await upgraded?.close();
      await directory.delete(recursive: true);
    }
  });
}
