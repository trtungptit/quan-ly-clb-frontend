function WelcomeBanner({ name }) {
  const initial = name ? name.charAt(0).toUpperCase() : "U";
  
  return (
    <section className="welcome-banner">
      <div className="welcome-banner__avatar-initial" style={{
        width: "60px",
        height: "60px",
        borderRadius: "50%",
        backgroundColor: "#d81b60",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "24px",
        fontWeight: "bold",
        marginRight: "16px"
      }}>
        {initial}
      </div>
      <div>
        <h2>
          Xin chào, <span>{name}</span> 👋
        </h2>
        <p>
          “Tham gia hoạt động là cách tốt nhất để phát triển bản thân và kết nối
          với mọi người.”
        </p>
      </div>
    </section>
  );
}

export default WelcomeBanner;
