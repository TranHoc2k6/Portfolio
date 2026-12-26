// Sửa toàn bộ thông tin cá nhân tại đây.
const DATA = {
  name: '[HỌ VÀ TÊN]', school: '[TÊN TRƯỜNG]', avatar: 'assets/images/avatar.svg',
  email: '[EMAIL]', github: '[GITHUB]', linkedin: '[LINKEDIN]',
  cv: '', // ví dụ: 'assets/cv.pdf'
  years: '[NĂM HỌC]', gpa: '', // để trống nếu không công khai
  intro: 'Sinh viên ngành Công nghệ thông tin, sẵn sàng cho cơ hội thực tập.',
  role: 'Aspiring Data Engineer / Software Developer',
  goal: 'I am an IT student passionate about building reliable software systems, working with data and designing meaningful digital experiences. My goal is to become a Data Engineer, develop strong engineering foundations and gain practical experience through real-world projects.',
  // Xóa kỹ năng bạn chưa dùng thật.
  skills: {Frontend:['HTML','CSS','JavaScript'], Backend:['C#','Python','SQL'], Data:['SQL Server','PostgreSQL','Data Processing'], Tools:['Git','GitHub','Visual Studio','VS Code'], Networking:['TCP/IP','Client-Server','Load Balancing','Network Programming']},
  projects: [
    {name:'DeliverMS',tags:['Web','Backend','Data'],desc:'Hệ thống quản lý giao nhận (đồ án, đang phát triển).',tech:'FastAPI, SQLAlchemy, PostgreSQL, Alembic, JWT, pytest, React + Vite',features:'[CHỨC NĂNG CHÍNH]'},
    {name:'Smart Heritage',tags:['Web','Backend'],desc:'Du lịch thông minh dùng iBeacon, đồ án nhóm.',tech:'iBeacon, mobile app, web admin, backend',features:'[CHỨC NĂNG CHÍNH]'},
    {name:'Load Balancer & Health Monitoring',tags:['Networking','Backend'],desc:'Cân bằng tải và theo dõi tình trạng máy chủ.',tech:'Client-server, network programming',features:'Load balancing, health monitoring, stress testing'},
    {name:'VLSM & RIP Lab',tags:['Networking'],desc:'Bài lab chia subnet và định tuyến.',tech:'Cisco Packet Tracer',features:'VLSM, RIP, routing'},
    {name:'Boardgame Matching',tags:['Game','Web'],desc:'Đặc tả thiết kế website ghép nhóm chơi boardgame (bài nhóm).',tech:'Phân tích, đặc tả yêu cầu',features:'Ghép nhóm người chơi'}
  ].map(p => ({role:'[VAI TRÒ]', github:'', demo:'', ...p})),
  activities: ['[HOẠT ĐỘNG / KINH NGHIỆM]'],
  certificates: 'Chưa có', awards: 'Chưa có', interests: '[SỞ THÍCH]',
  journal: '[HÀNH TRÌNH HỌC LẬP TRÌNH CỦA BẠN]'
};
