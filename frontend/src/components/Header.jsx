export default function Header() {
  return (
    <header className="main-header">
      <div className="logo">
        <h1>URBAN GLORY</h1>
        <span className="subtitle">"STUDIO"</span>
      </div>
      <nav className="main-nav">
        <a href="#">SHOP ALL</a>
        <a href="#">COLLECTIONS</a>
        <a href="#">ARCHIVE</a>
      </nav>
      <div className="header-actions">
        <button className="icon-btn">SEARCH</button>
        <button className="icon-btn">CART (0)</button>
      </div>
    </header>
  );
}
