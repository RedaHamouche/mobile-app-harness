# Data

<a id="data1"></a>

## Bounded reads

*Any list or export*

**Guarantee** · The server enforces a maximum page size. Pagination follows a cursor on a stable, unique sort order. No paginated response grows with the data; an export is streamed or produced as a background job, without loading everything into memory.

**Proof** · A missing or huge limit is rejected. An insert during the traversal creates neither a duplicate nor a gap.

**What can go wrong** · Everything works with 50 rows in development. At 50,000, the route exhausts memory and the screen freezes.

**Example** · `GET /orders?limit=50&after=cursor`. The cursor encodes the date and the id of the last item received, not a page number.

**Tools** · Cursor pagination (also called keyset pagination). In GraphQL, Relay's Connections model.

**Bounded pagination · Paginated collection** · Cap page size. Include the last sort key and a unique tie-breaker in the cursor. Create ties at a page boundary and insert an item at the front between reads. Verify each original ID appears exactly once.

**Test case** · Create 23 tickets at the same instant and request pages of 10. A timestamp-only cursor would lose 13 tickets. Expect 10, 10 and 3 distinct IDs.

**Test tools** · PostgreSQL · Supertest

<a id="data2"></a>

## Query cost

*Query in a loop, new filter or sort*

**Guarantee** · The number of queries does not depend on the number of rows (no "N+1"). Every filter used in production has its index.

**Proof** · Query counter in an integration test. Execution plan inspected on a realistic volume.

**What can go wrong** · A list of 100 items triggers 101 queries. The page takes ten seconds as soon as the table grows.

**Example** · Loading the authors of 100 articles: one query with a join or an `IN (...)`, not one query per article.

**Tools** · `EXPLAIN ANALYZE` and `pg_stat_statements` on Postgres. The ORM's query log. DataLoader to batch reads.

**Query cost · Related records** · Batch related reads. Inspect the query plan on a representative dataset. Increase distinct relations within one page. Verify SQL query count stays bounded independently of row count.

**Test case** · Display totals for 40 invoices. Look for a line-item query repeated 40 times in the trace and verify that one grouped query replaces it.

**Test tools** · OpenTelemetry · PostgreSQL

<a id="data3"></a>

## Cache and freshness

*Any server-side cache*

**Guarantee** · The key includes everything that changes the response: user, permissions, scope. A write invalidates the entry, expiry is only a safety net. An empty or failing cache breaks nothing.

**Proof** · Write then immediate read. User B never reads A's entry.

**What can go wrong** · A user sees someone else's dashboard, or does not see what they just saved.

**Example** · Key `dashboard:{userId}`, deleted on every write that changes that dashboard, with a five-minute time to live as a fallback.

**Tools** · Redis on the server. TanStack Query on the client, with its keys and its invalidation.

**Cache freshness · Cached data update** · Refresh affected caches after a write. Discard responses older than the confirmed change. Hold a read until the write is confirmed. Verify its late response cannot restore stale data in any view.

**Test case** · Star an item on its detail page, then return to cached search results. The star and count must update together without a manual refresh.

**Test tools** · TanStack Query · Playwright

<a id="data4"></a>

## Expand, contract

*Schema or API change*

**Guarantee** · Add the new, migrate, then remove the old, over several releases. Old and new clients coexist in the meantime, including mobile apps that have not been updated. An unknown state is never treated as a success.

**Proof** · Old client on new server, instances on mixed versions, partially migrated data. The server can roll back, an installed app cannot.

**What can go wrong** · A column is renamed in one go: the old version still in service crashes during the deployment, and already installed apps break.

**Example** · Renaming `name` to `displayName`: add the column, write to both, backfill existing rows, read the new one, then drop the old one once no client reads it anymore.

**Tools** · ORM migrations (Prisma, TypeORM) or Flyway, shipped in several steps. An API version number when a breaking change is unavoidable.

**Expand and contract · Overlapping releases** · Expand the schema, backfill data and switch reads. Keep the old contract while supported versions depend on it. Alternate writes from both versions on the same data. Read each change back through both versions.

**Test case** · While migrating minutes to seconds, save 2 minutes with the old client. The new one must show 120 seconds even after rerunning the migration.

**Test tools** · PostgreSQL · Testcontainers

<a id="data5"></a>

## Non-blocking migration

*Schema change on a populated table*

**Guarantee** · Short locks with a maximum wait. Index created without blocking writes. Data backfilled in batches, restartable, outside the schema transaction.

**Proof** · Migration run on a copy at real volume, with writes happening in parallel.

**What can go wrong** · The migration locks a large table for three minutes. Every query piles up and the service goes down.

**Example** · On Postgres, `CREATE INDEX CONCURRENTLY`, and a backfill in batches of 1000 rows that can resume where it stopped.

**Tools** · `CREATE INDEX CONCURRENTLY` and `lock_timeout` on Postgres. Squawk to review a migration automatically and flag dangerous locks.

**Online migration · Migration under load** · Bound lock waits. Migrate in small batches and checkpoint each committed batch. Interrupt the backfill under load in isolation. Check write latency and verify no duplicate or missing records after resuming.

**Test case** · Hold a lock on a row in the first batch. The migration must back off within its time limit and revisit that row once the lock is released.

**Test tools** · PostgreSQL · pgbench

<a id="data6"></a>

## Restored backup

*Any durable data*

**Guarantee** · Maximum acceptable loss and recovery time are put in numbers. A copy exists outside the main hosting provider. A backup that was never restored is not a backup.

**Proof** · Dated restore into an empty environment, counts compared to the original.

**What can go wrong** · On the day of the incident, you find out the backup is empty, encrypted with a lost key, or three months old.

**Example** · Once a quarter, restore the latest backup into a fresh database and check the number of users and orders.

**Tools** · `pg_dump`, the hosting provider's point-in-time recovery (PITR), a copy in object storage (S3, R2) at another provider.

**Verified recovery · Backup verification** · Restore a backup in isolation. Measure recovery time and the gap from the last expected write. Read recent records and their dependencies through the restored system. Compare integrity and recovery measurements with the targets.

**Test case** · Restore a test catalog and add an item. A stale sequence can reuse an existing ID and break inserts. Expect a fresh unique key.

**Test tools** · pg_restore · psql

<a id="data7"></a>

## Test and demo data

*Local, staging or demo environment*

**Guarantee** · Non-production data comes from a versioned seed script that is repeatable and realistic (volumes, edge cases, languages). Never a raw copy of production with real personal data.

**Proof** · An empty database fills up with one command. No real email address or real name in a staging environment.

**What can go wrong** · Production is copied to staging "for testing". A test email goes out to real customers, and a staging leak becomes a personal data leak.

**Example** · `yarn db:seed` creates 3 accounts, 50 orders including one refunded, an 80-character name and an account in Japanese.

**Tools** · ORM seed scripts (Prisma, TypeORM), Faker to generate data, an anonymization tool if a production copy is truly needed.

**Reproducible fixtures · Stateful tests** · Generate isolated synthetic data per test. Freeze the clock and prepare values on both sides of the boundary. Run two suites in parallel. Verify each sees only its own data and produces the same boundary results.

**Test case** · Create a subscription one second from expiry. Runs on different calendar dates must both allow access now and reject it two simulated seconds later.

**Test tools** · Vitest · Faker
