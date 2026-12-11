import { useEffect, useState } from "react";

export type User = { id: number; name: string; email: string; age: number };
type Key = "name" | "email" | "age";
type Sort = { key: Key; dir: "asc" | "desc" };

const COLUMNS: { key: Key; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "age", label: "Age" },
];

/** Pure, so filtering and sorting can be tested without rendering anything. */
export function selectRows(users: User[], query: string, sort: Sort): User[] {
  const q = query.trim().toLowerCase();
  const sign = sort.dir === "asc" ? 1 : -1;
  return users
    .filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .sort((a, b) => {
      const [x, y] = [a[sort.key], b[sort.key]];
      return sign * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
    });
}

type Load = { status: "loading" } | { status: "error" } | { status: "ready"; users: User[] };

/** `fetchUsers` must be stable (defined outside the component, or wrapped in useCallback). */
export function UserTable({ fetchUsers }: { fetchUsers: (signal: AbortSignal) => Promise<User[]> }) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "name", dir: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchUsers(ctrl.signal).then(
      (users) => !ctrl.signal.aborted && setLoad({ status: "ready", users }),
      () => !ctrl.signal.aborted && setLoad({ status: "error" }),
    );
    return () => ctrl.abort();
  }, [fetchUsers, attempt]);

  if (load.status === "loading") return <p role="status">Loading users…</p>;
  if (load.status === "error")
    return (
      <p role="alert">
        Couldn&apos;t load users.{" "}
        <button
          onClick={() => {
            setLoad({ status: "loading" });
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </button>
      </p>
    );

  const rows = selectRows(load.users, query, sort);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: Key) {
    setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
  }

  return (
    <section>
      <input
        type="search"
        aria-label="Search users"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(1); // otherwise you can be left on page 5 of 1
        }}
      />
      <label>
        Rows per page{" "}
        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
        >
          {[10, 25, 50].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>

      <table>
        <thead>
          <tr>
            {COLUMNS.map(({ key, label }) => {
              const sorted = sort.key === key;
              return (
                <th key={key} scope="col" aria-sort={sorted ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                  <button onClick={() => toggleSort(key)}>
                    {label} <span aria-hidden>{sorted ? (sort.dir === "asc" ? "▲" : "▼") : ""}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map((u) => (
            <tr key={u.id}>
              {COLUMNS.map(({ key }) => (
                <td key={key}>{u[key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p>No users match “{query}”.</p> : null}

      <nav aria-label="Pages">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span role="status">
          Page {page} of {pages}
        </span>
        <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </nav>
    </section>
  );
}
