// Left-hand marketing panel shown beside the login and register forms
export default function AuthHero() {
  return (
    <div className="auth-hero">
      <div className="hero-icon">&#128197;</div>
      <h1>
        Book your time.
        <br />
        Skip the clashes.
      </h1>
      <p>
        Reserve a slot in seconds. No overlaps, no double bookings, and a clear
        history of everything you booked.
      </p>
      <ul>
        <li>Live slot availability</li>
        <li>Instant booking and cancellation</li>
        <li>Separate tools for managers</li>
      </ul>
    </div>
  );
}
