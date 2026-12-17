// Shows a success or error message: msg = { type: "success" | "error", text }
export default function Message({ msg }) {
  if (!msg) return null;
  return <p className={`msg ${msg.type}`}>{msg.text}</p>;
}
