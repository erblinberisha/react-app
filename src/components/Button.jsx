export default function Button() {
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fontFamily: 'Arial, sans-serif'}}>
      <button
        style={{padding: '16px 40px', fontSize: '18px', fontWeight: 'bold', color: '#fff', background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', border: 'none', borderRadius: '50px', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.2)', transition: 'all 0.3s ease', letterSpacing: '1px', textTransform: 'uppercase'}}
        onMouseEnter={(e) => {e.target.style.transform = 'translateY(-3px)'; e.target.style.boxShadow = '0 12px 25px rgba(0,0,0,0.3)';}}
        onMouseLeave={(e) => {e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.2)';}}
        onClick={() => alert('Button clicked!')}
      >
        Click Me
      </button>
    </div>
  );
}
