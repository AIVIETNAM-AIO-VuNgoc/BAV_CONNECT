// Draft policies for the student competition prototype; not a live legal contract.
const sections=[
 {id:'use',title:'Điều khoản sử dụng',icon:'books',items:[
  ['Giới thiệu và phạm vi','BAV Connect là dự án prototype phục vụ cuộc thi Dev Champion, hướng tới việc kết nối sinh viên Học viện Ngân hàng qua mua bán, trao đổi, cho tặng vật phẩm và cộng đồng học tập. Đây không phải dịch vụ chính thức của Học viện.'],
  ['Điều kiện sử dụng','Nền tảng hướng tới sinh viên BAV. Người dùng cung cấp thông tin đúng sự thật khi sử dụng phiên bản thực tế và tuân thủ quy định của trường, pháp luật và các chính sách bên dưới. Trong prototype, chỉ dùng danh tính và thông tin mô phỏng.'],
  ['Tài khoản và bảo mật','Bảo mật mật khẩu, không chia sẻ tài khoản hoặc mã xác minh. Kiểm tra thông báo đăng nhập và báo cáo khi phát hiện truy cập bất thường. Xác minh email và liên kết Google hiện chỉ được mô phỏng.'],
  ['Quyền và nghĩa vụ','Người dùng có thể tìm kiếm, đăng vật phẩm, gửi đề nghị, trò chuyện và tham gia nhóm theo quyền được cấp. Chịu trách nhiệm về tính trung thực của nội dung và cách ứng xử với người khác.'],
  ['Vai trò của nền tảng','BAV Connect hỗ trợ người dùng tìm thấy nhau và ghi nhận tiến trình trao đổi; không trực tiếp bán hoặc sở hữu hàng hóa người dùng đăng. Nền tảng sẽ tiếp nhận báo cáo trong phạm vi chức năng và trách nhiệm áp dụng.'],
  ['Tiến trình giao dịch','Hai bên gửi đề nghị, chấp nhận để giữ chỗ, kiểm tra vật phẩm và xác nhận hoàn thành. Không xác nhận trước khi thực sự nhận vật phẩm.'],
  ['Thanh toán','Phiên bản 1.0 không xử lý thanh toán trực tuyến. Hai bên tự thống nhất giá, địa điểm và phương thức thanh toán. Không cung cấp thông tin thẻ, mã OTP hoặc mật khẩu trên nền tảng.'],
  ['Khiếu nại và tranh chấp','Dự kiến người dùng có thể báo cáo bài đăng hoặc liên hệ bộ phận hỗ trợ, cung cấp thông tin cần thiết để xem xét. Hai bên được khuyến khích giải quyết trên tinh thần thiện chí; các quyền theo pháp luật được bảo lưu.'],
  ['Vi phạm và xử lý','Nội dung hoặc tài khoản có hành vi vi phạm có thể được xem xét và xử lý theo chính sách kiểm duyệt, căn cứ tính chất và mức độ vi phạm.'],
  ['Quyền sở hữu trí tuệ','Tôn trọng quyền tác giả, nhãn hiệu và quyền đối với hình ảnh, tài liệu. Chỉ đăng hoặc chia sẻ nội dung mà mình có quyền sử dụng; không mạo nhận sở hữu nội dung của người khác.'],
  ['Phạm vi trách nhiệm','Không có bảo đảm về chất lượng vật phẩm hay kết quả kết nối giữa người dùng. Không điều khoản nào nhằm loại trừ trách nhiệm bắt buộc hoặc quyền hợp pháp của người dùng.'],
  ['Cập nhật và liên hệ','Nhóm dự án sẽ công bố phiên bản chính sách và thông báo thay đổi quan trọng trước khi áp dụng trong bản vận hành. Kênh hỗ trợ chính thức sẽ được công bố khi triển khai; hiện tại phản hồi thông qua nhóm phát triển Dev Champion.']
 ]},
 {id:'market',title:'Chính sách Marketplace',icon:'bag',items:[
  ['Vật phẩm được phép','Sách, giáo trình và tài liệu được phép lưu hành; thiết bị học tập, công nghệ, đồ sinh hoạt, dụng cụ thể thao, quần áo và phụ kiện được phép mua bán, trao đổi hoặc cho tặng.'],
  ['Vật phẩm không được phép','Hàng bất hợp pháp, hàng giả hoặc mất cắp; tài liệu vi phạm bản quyền hoặc đề thi rò rỉ; tài khoản và dữ liệu cá nhân của người khác; vũ khí, chất cấm, vật phẩm nguy hiểm và dịch vụ lừa đảo.'],
  ['Đăng bài trung thực','Hình ảnh phải phản ánh đúng vật phẩm; mô tả rõ tình trạng, lỗi, giá và điều kiện trao đổi. Không đăng trùng lặp để spam, đánh lừa về giá hoặc che giấu lỗi. Cập nhật tình trạng sau giao dịch.']
 ]},
 {id:'community',title:'Tiêu chuẩn cộng đồng',icon:'chat',items:[
  ['Kết nối tích cực','Tôn trọng người khác, chia sẻ kiến thức, hỗ trợ học tập, tìm đồng đội dự án và tham gia nhóm theo sở thích. Tranh luận trên tinh thần xây dựng.'],
  ['Hành vi không được phép','Không xúc phạm, bắt nạt, quấy rối, đe dọa, mạo danh, spam, lừa đảo, phát tán thông tin sai lệch gây hại hoặc công khai dữ liệu cá nhân trái phép. Quy tắc áp dụng cho nhóm, tin nhắn và nội dung đăng tải.'],
  ['Quản lý nhóm','Người tạo nhóm có thể quản lý hoạt động trong phạm vi quyền được cấp, áp dụng quy tắc minh bạch và không lạm dụng quyền. Vi phạm có thể được báo cáo để xem xét.']
 ]},
 {id:'privacy',title:'Chính sách quyền riêng tư',icon:'star',items:[
  ['Dữ liệu trong prototype','Bản demo sử dụng dữ liệu giả lập trên trình duyệt (localStorage hoặc sessionStorage) để lưu hồ sơ, vật phẩm, nhóm, hội thoại, lịch sử giao dịch và tùy chọn giao diện. Không nhập thông tin cá nhân thật, mật khẩu thật hay tài liệu nhạy cảm.'],
  ['Thông tin dự kiến của phiên bản chính thức','Thông tin tài khoản, email, hồ sơ sinh viên, dữ liệu xác minh, nội dung đăng tải và giao dịch cần thiết cho tính năng. Phạm vi dữ liệu Google OAuth sẽ được thông báo trước khi người dùng cấp quyền; bản demo không kết nối Google thật.'],
  ['Mục đích sử dụng','Dự kiến dùng dữ liệu để cung cấp tài khoản, xác minh, tìm kiếm, liên lạc, gợi ý Smart Matching dựa trên nhu cầu, phòng chống lạm dụng và hỗ trợ giao dịch. Không mặc định sử dụng cho mục đích ngoài phạm vi đã thông báo.'],
  ['Tin nhắn, hình ảnh và tệp','Bản demo lưu nội dung trên trình duyệt. Tính năng tải ảnh, tệp và ghi âm chỉ hoạt động khi người dùng chọn hoặc cấp quyền cần thiết. Phiên bản thực tế phải có quy tắc lưu trữ, truy cập và chia sẻ rõ ràng.'],
  ['Cookie và bộ nhớ','Tùy chọn giao diện, phiên đăng nhập demo và dữ liệu mẫu được lưu cục bộ. Nút Đặt lại demo xóa dữ liệu BAV Connect trên trình duyệt hiện tại; không phải yêu cầu xóa tài khoản thật.'],
  ['Quyền và bảo mật dữ liệu','Phiên bản chính thức cần thông báo thời hạn lưu trữ, bên nhận dữ liệu, biện pháp bảo mật và các kênh yêu cầu truy cập, chỉnh sửa, xóa hoặc thực hiện quyền dữ liệu khác theo quy định áp dụng. Chính sách sẽ được hoàn thiện trước khi thu thập dữ liệu thật.']
 ]},
 {id:'safety',title:'An toàn giao dịch',icon:'swap',items:[
  ['Gặp gỡ an toàn','Ưu tiên địa điểm công cộng, đông người trong khuôn viên trường. Kiểm tra tình trạng vật phẩm và thống nhất giá trước khi thanh toán hoặc trao đổi.'],
  ['Phòng tránh lừa đảo','Cảnh giác yêu cầu đặt cọc đáng ngờ, liên kết lạ, yêu cầu mã OTP, mật khẩu hoặc thông tin thanh toán. Không chuyển tiền khi chưa xác minh đối tác và vật phẩm.'],
  ['Xác nhận và báo cáo','Chỉ xác nhận hoàn thành khi đã nhận và kiểm tra vật phẩm. Giữ thông tin cần thiết khi có tranh chấp, báo cáo nội dung đáng ngờ; phiếu giao dịch trong BAV Connect không phải hóa đơn thanh toán.']
 ]},
 {id:'moderation',title:'Kiểm duyệt và xử lý vi phạm',icon:'bell',items:[
  ['Mức 1 — Nhắc nhở','Cảnh cáo và hướng dẫn điều chỉnh hành vi với vi phạm nhẹ, khi phù hợp.'],
  ['Mức 2 — Gỡ nội dung','Ẩn hoặc gỡ nội dung, bài đăng vi phạm sau khi xem xét.'],
  ['Mức 3 — Hạn chế tạm thời','Hạn chế chức năng hoặc khóa tài khoản tạm thời khi cần thiết để phòng ngừa vi phạm tiếp diễn.'],
  ['Mức 4 — Khóa tài khoản','Với vi phạm nghiêm trọng hoặc tái phạm, có thể khóa tài khoản theo quy trình kiểm duyệt và quy định áp dụng.'],
  ['Khiếu nại quyết định','Người dùng cần được biết lý do xử lý trong phạm vi phù hợp và có cơ hội gửi khiếu nại. Admin hoặc Moderator xem xét thông tin khách quan, bảo mật dữ liệu và tránh xung đột lợi ích. Các cơ chế này mới là định hướng nghiệp vụ, chưa có backend thực tế.']
 ]}
];
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const tabTitles=['Sử dụng','Marketplace','Cộng đồng','Riêng tư','An toàn','Kiểm duyệt'];
const nav=()=>sections.map((s,i)=>'<button type="button" class="rule-nav-item '+(i===0?'active':'')+'" data-rule="'+s.id+'" aria-current="'+(i===0?'true':'false')+'" aria-label="'+s.title+'" title="'+s.title+'"><img src="assets/'+s.icon+'.png" alt=""><span>'+tabTitles[i]+'</span></button>').join('');
export function termsPage(){
 return '<div class="rulebook-layout rulebook-browser-layout"><div class="rulebook-device"><div class="rule-laptop"><div class="rule-laptop-lid"><span class="rule-camera" aria-hidden="true"></span><div class="rule-screen rule-browser"><div class="rule-browser-tabbar"><div class="rule-window-lights" aria-hidden="true"><span class="rule-light close">×</span><span class="rule-light minimize">−</span><span class="rule-light maximize">+</span></div><nav id="rule-nav" aria-label="Các tab điều khoản">'+nav()+'</nav></div><div class="rule-browser-toolbar"><div class="rule-address"><img src="assets/logo.png" alt=""><span>BAV Connect</span><small>/ rulebook</small></div><label class="rule-search"><span aria-hidden="true">⌕</span><input id="rule-search" type="search" placeholder="Tìm điều khoản..." aria-label="Tìm điều khoản"></label><span class="rule-percent" id="rule-progress-label">0%</span></div><div class="rule-progress" role="progressbar" aria-label="Tiến độ đọc" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p id="rule-empty" hidden>Không có mục phù hợp.</p><article class="rule-scroll" id="rule-scroll" tabindex="0" aria-label="Nội dung điều khoản, cuộn để đọc"><div class="rule-intro"><img src="assets/books.png" alt=""><h1>Sổ tay Campus</h1><p>Đọc kỹ các quy tắc để cùng xây dựng một cộng đồng sinh viên an toàn, văn minh.</p><span>V1.0 · Dự thảo prototype</span></div>'+sections.map((s,i)=>'<section id="rule-'+s.id+'" class="rule-section"><div class="rule-chapter"><span>'+String(i+1).padStart(2,'0')+'</span><h2>'+s.title+'</h2></div>'+s.items.map(([title,copy])=>'<div class="rule-clause"><h3>'+title+'</h3><p>'+copy+'</p></div>').join('')+'</section>').join('')+'<div class="rule-end">Bạn đã đọc đến cuối sổ tay.<button type="button" id="rule-top">Về đầu sổ tay</button></div></article></div></div><div class="rule-laptop-base" aria-hidden="true"><span></span></div></div></div></div>';
}
export function mountTerms({restore=false}={}){
 const scroll=document.querySelector('#rule-scroll'),search=document.querySelector('#rule-search'),nav=document.querySelector('#rule-nav');if(!scroll||!nav)return;
 const buttons=[...nav.querySelectorAll('[data-rule]')],parts=sections.map(s=>document.getElementById('rule-'+s.id));
 const smooth=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 function update(){
  const limit=scroll.scrollHeight-scroll.clientHeight,percent=limit>0?Math.max(0,Math.min(100,Math.round(scroll.scrollTop/limit*100))):100;
  document.querySelector('#rule-progress-label').textContent=percent+'%';document.querySelector('.rule-progress i').style.width=percent+'%';document.querySelector('.rule-progress').setAttribute('aria-valuenow',percent);
  const top=scroll.getBoundingClientRect().top;let current=0;
  parts.forEach((p,i)=>{if(p&&p.getBoundingClientRect().top-top<=55)current=i});
  if(percent===100)current=parts.length-1;
  buttons.forEach((b,i)=>{b.classList.toggle('active',i===current);b.setAttribute('aria-current',i===current?'true':'false')});const active=buttons[current];if(active&&!active.hidden&&nav.scrollWidth>nav.clientWidth){const r=active.getBoundingClientRect(),nr=nav.getBoundingClientRect();if(r.left<nr.left||r.right>nr.right)nav.scrollTo({left:nav.scrollLeft+r.left+r.width/2-nr.left-nr.width/2,behavior:'auto'})}
 }
 function goTo(index){let part=parts[index];if(!part)return;scroll.scrollTo({top:scroll.scrollTop+part.getBoundingClientRect().top-scroll.getBoundingClientRect().top-13,behavior:smooth()})}
 buttons.forEach((b,i)=>b.onclick=()=>goTo(i));
 search.oninput=()=>{let query=fold(search.value.trim()),count=0;sections.forEach((s,i)=>{let match=fold([s.title,...s.items.flat()].join(' ')).includes(query);buttons[i].hidden=!match;if(match)count++});document.querySelector('#rule-empty').hidden=count>0};
 scroll.addEventListener('scroll',update,{passive:true});document.querySelector('#rule-top').onclick=()=>scroll.scrollTo({top:0,behavior:smooth()});if(restore)scroll.scrollTop=restore;update();
}
