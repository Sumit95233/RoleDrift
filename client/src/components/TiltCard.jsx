export default function TiltCard({ children, className = "", hover = false }) {
  return (
    <div className={`paper-card rounded-2xl ${hover ? "paper-card-hover" : ""} ${className}`}>
      {children}
    </div>
  );
}