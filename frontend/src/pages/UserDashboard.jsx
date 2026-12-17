import { useCallback, useEffect, useState } from "react";
import {
  bookingApi,
  cachedSlot,
  dayMonth,
  errorMessage,
  formatDate,
  formatDateTime,
  formatTime,
  rememberSlots,
  slotApi,
} from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Message from "../components/Message.jsx";

export default function UserDashboard() {
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, b] = await Promise.all([slotApi.available(), bookingApi.mine()]);
      rememberSlots(s.data);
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

  const book = async (slot) => {
    setBusy(slot.id);
    setMsg(null);
    try {
      await bookingApi.book(slot.id);
      setMsg({ type: "success", text: `Booked "${slot.title}"` });
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setBusy(null);
      load();
    }
  };

  const cancel = async (booking) => {
    setBusy(booking.id);
    setMsg(null);
    try {
      await bookingApi.cancel(booking.id);
      setMsg({ type: "success", text: "Booking cancelled" });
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

  const confirmed = bookings.filter((b) => b.status === "CONFIRMED").length;
  const cancelled = bookings.filter((b) => b.status === "CANCELLED").length;

  return (
    <>
      <div className="banner">
        <div>
          <h2>Hello, {user.name} &#128075;</h2>
          <p>Pick a slot that suits you and book it in one click.</p>
        </div>
      </div>

      <Message msg={msg} />

      <div className="stats">
        <div className="stat green">
          <div className="icon">&#128994;</div>
          <div className="num">{slots.length}</div>
          <div className="label">Available slots</div>
        </div>
        <div className="stat blue">
          <div className="icon">&#9989;</div>
          <div className="num">{confirmed}</div>
          <div className="label">Confirmed bookings</div>
        </div>
        <div className="stat red">
          <div className="icon">&#10060;</div>
          <div className="num">{cancelled}</div>
          <div className="label">Cancelled bookings</div>
        </div>
      </div>

      <h3 className="section-title">Available slots</h3>
      {slots.length === 0 ? (
        <div className="card empty">
          <div className="empty-icon">&#128566;</div>
          <p>No slots are available right now. Please check again later.</p>
        </div>
      ) : (
        <div className="slot-grid">
          {slots.map((s) => {
            const dm = dayMonth(s.startTime);
            return (
              <div className="slot-card" key={s.id}>
                <div className="slot-date">
                  <span className="day">{dm.day}</span>
                  <span className="mon">{dm.mon}</span>
                </div>
                <div className="slot-info">
                  <h4>{s.title}</h4>
                  <p>{formatDate(s.startTime)}</p>
                  <p className="time">
                    {formatTime(s.startTime)} - {formatTime(s.endTime)}
                  </p>
                  <span className="tag available">Available</span>
                </div>
                <button
                  className="btn"
                  disabled={busy === s.id}
                  onClick={() => book(s)}
                >
                  {busy === s.id ? "Booking..." : "Book"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <h3 className="section-title">My bookings</h3>
      <section className="card">
        {bookings.length === 0 ? (
          <p className="hint">You have not booked any slot yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Slot</th>
                <th>Time</th>
                <th>Booked on</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const slot = cachedSlot(b.slotId);
                return (
                  <tr key={b.id}>
                    <td>{slot ? slot.title : `Slot ${b.slotId}`}</td>
                    <td>
                      {slot
                        ? `${formatDateTime(slot.startTime)} - ${formatTime(slot.endTime)}`
                        : "-"}
                    </td>
                    <td>{formatDateTime(b.bookedAt)}</td>
                    <td>
                      <span className={`tag ${b.status.toLowerCase()}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      {b.status === "CONFIRMED" && (
                        <button
                          className="btn danger"
                          disabled={busy === b.id}
                          onClick={() => cancel(b)}
                        >
                          {busy === b.id ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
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
