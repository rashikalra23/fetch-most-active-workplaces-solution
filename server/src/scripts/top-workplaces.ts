/**
 * Script: Top Workplaces
 * Usage: npm run start:topWorkplaces
 * Fetches the top 3 active workplaces by completed shifts.
 */

const API_BASE_WORKPLACE = process.env.API_BASE_URL || "http://localhost:3000";

async function mainWorkplaces() {
  try {
    // 1. Fetch all shifts
    const shiftsRes = await fetch(`${API_BASE_WORKPLACE}/shifts`);
    if (!shiftsRes.ok) throw new Error("Failed to fetch shifts");
    const { data: shifts } = await shiftsRes.json();

    // 2. Filter completed shifts
    const completed = shifts.filter((s: any) => s.workerId && !s.cancelledAt);

    // 3. Count completed shifts per workplace
    const counts: Record<number, number> = {};
    for (const s of completed) {
      if (!s.workplaceId) continue;
      counts[s.workplaceId] = (counts[s.workplaceId] || 0) + 1;
    }

    // 4. Sort by number of shifts and take top 3
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // 5. Fetch workplace names
    const results = [];
    for (const [id, count] of sorted) {
      const res = await fetch(`${API_BASE_WORKPLACE}/workplaces/${id}`);
      const { data: workplace } = await res.json();
      results.push({ name: workplace.name, shifts: count });
    }

    // 6. Print final result
    console.log(JSON.stringify(results, null, 2));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

mainWorkplaces();
