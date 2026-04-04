function WelcomeBanner() {
  return (
    <section className="welcome-banner">
      <img
        src="https://i.pravatar.cc/120?img=47"
        alt="avatar"
        className="welcome-banner__avatar"
      />
      <div>
        <h2>
          Xin chào, <span>Nguyễn Thị Minh Anh</span> 👋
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
