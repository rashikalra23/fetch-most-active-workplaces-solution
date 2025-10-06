/**
 * Script: Top Workers
 * Usage: npm run start:topWorkers
 * Fetches the top 3 active workers by completed shifts.
 */

const API_BASE_WORKER = process.env.API_BASE_URL || "http://localhost:3000";

async function mainWorkers() {
  try {
    // 1. Fetch all shifts
    const shiftsRes = await fetch(`${API_BASE_WORKER}/shifts`);
    if (!shiftsRes.ok) throw new Error("Failed to fetch shifts");
    const { data: shifts } = await shiftsRes.json();

    // 2. Filter completed + claimed shifts
    const completed = shifts.filter((s: any) => s.workerId && !s.cancelledAt);

    // 3. Count per worker
    const counts: Record<number, number> = {};
    for (const s of completed) {
      counts[s.workerId] = (counts[s.workerId] || 0) + 1;
    }

    // 4. Sort and top 3
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // 5. Fetch worker names
    const results = [];
    for (const [id, count] of sorted) {
      const res = await fetch(`${API_BASE_WORKER}/workers/${id}`);
      const { data: worker } = await res.json();
      results.push({ name: worker.name, shifts: count });
    }

    // 6. Print final output
    console.log(JSON.stringify(results, null, 2));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

mainWorkers();
