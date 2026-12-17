import { useCallback, useEffect, useMemo, useState } from "react";
import { bookingApi, errorMessage, formatDateTime, slotApi } from "../api.js";
import Message from "../components/Message.jsx";

const emptyForm = { title: "", startTime: "", endTime: "" };

// datetime-local gives "2026-12-20T10:00"; the backend expects seconds too
const withSeconds = (v) => (v.length === 16 ? `${v}:00` : v);

export default function ManagerDashboard() {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, b] = await Promise.all([slotApi.all(), bookingApi.all()]);
      setSlots(s.data);
      setBookings(b.data);
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const bookedSlotIds = useMemo(
    () =>
      new Set(bookings.filter((b) => b.status === "CONFIRMED").map((b) => b.slotId)),
    [bookings]
  );
  const slotById = useMemo(
    () => Object.fromEntries(slots.map((s) => [s.id, s])),
    [slots]
  );

  const statusOf = (slot) => {
    if (bookedSlotIds.has(slot.id)) return "Booked";
    if (!slot.active) return "Blocked";
    if (new Date(slot.startTime) <= new Date()) return "Expired";
    return "Available";
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const createSlot = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (new Date(form.endTime) <= new Date(form.startTime)) {
      setMsg({ type: "error", text: "End time must be after start time" });
      return;
    }
    setCreating(true);
    try {
      await slotApi.create({
        title: form.title.trim(),
        startTime: withSeconds(form.startTime),
        endTime: withSeconds(form.endTime),
      });
      setMsg({ type: "success", text: "Slot created" });
      setForm(emptyForm);
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setCreating(false);
      load();
    }
  };

  const toggle = async (slot) => {
    setBusy(slot.id);
    setMsg(null);
    try {
      await slotApi.setActive(slot.id, !slot.active);
      setMsg({
        type: "success",
        text: slot.active ? "Slot blocked" : "Slot unblocked",
      });
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setBusy(null);
      load();
    }
  };

  if (loading) {
    return <p>Loading... the server may take up to a minute to wake up.</p>;
  }

  return (
    <>
      <div className="banner">
        <div>
          <h2>Manager Dashboard &#128188;</h2>
          <p>Create slots, block or unblock them, and track every booking.</p>
        </div>
      </div>
      <Message msg={msg} />

      <div className="stats">
        <div className="stat">
          <div className="num">{slots.length}</div>
          <div className="label">Total slots</div>
        </div>
        <div className="stat green">
          <div className="num">{slots.filter((s) => statusOf(s) === "Available").length}</div>
          <div className="label">Available</div>
        </div>
        <div className="stat blue">
          <div className="num">{slots.filter((s) => statusOf(s) === "Booked").length}</div>
          <div className="label">Booked</div>
        </div>
        <div className="stat red">
          <div className="num">{slots.filter((s) => statusOf(s) === "Blocked").length}</div>
          <div className="label">Blocked</div>
        </div>
        <div className="stat grey">
          <div className="num">{bookings.length}</div>
          <div className="label">All bookings</div>
        </div>
      </div>

      <section className="card">
        <h3>Create a slot</h3>
        <form onSubmit={createSlot} className="inline-form">
          <label>
            Title
            <input name="title" value={form.title} onChange={change} required />
          </label>
          <label>
            Start
            <input
              type="datetime-local"
              name="startTime"
              value={form.startTime}
              onChange={change}
              required
            />
          </label>
          <label>
            End
            <input
              type="datetime-local"
              name="endTime"
              value={form.endTime}
              onChange={change}
              required
            />
          </label>
          <button className="btn" disabled={creating}>
            {creating ? "Creating..." : "Create slot"}
          </button>
        </form>
        <p className="hint">Slots cannot overlap with an existing slot and must be in the future.</p>
      </section>

      <section className="card">
        <h3>All slots</h3>
        {slots.length === 0 ? (
          <p className="hint">No slots created yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Start</th>
                <th>End</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {slots.map((s) => {
                const status = statusOf(s);
                return (
                  <tr key={s.id}>
                    <td>{s.title}</td>
                    <td>{formatDateTime(s.startTime)}</td>
                    <td>{formatDateTime(s.endTime)}</td>
                    <td>
                      <span className={`tag ${status.toLowerCase()}`}>{status}</span>
                    </td>
                    <td>
                      <button
                        className={s.active ? "btn danger" : "btn"}
                        disabled={busy === s.id}
                        onClick={() => toggle(s)}
                      >
                        {s.active ? "Block" : "Unblock"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h3>All bookings</h3>
        {bookings.length === 0 ? (
          <p className="hint">No bookings yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Slot</th>
                <th>Time</th>
                <th>Booked by</th>
                <th>Booked on</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const slot = slotById[b.slotId];
                return (
                  <tr key={b.id}>
                    <td>{slot ? slot.title : b.slotId}</td>
                    <td>
                      {slot
                        ? `${formatDateTime(slot.startTime)} - ${formatDateTime(slot.endTime)}`
                        : "-"}
                    </td>
                    <td>{b.userId}</td>
                    <td>{formatDateTime(b.bookedAt)}</td>
                    <td>
                      <span className={`tag ${b.status.toLowerCase()}`}>{b.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
