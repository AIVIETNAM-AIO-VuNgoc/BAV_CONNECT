-- Chạy SAU BAV_Connect_V59_PostgreSQL.sql trên database thử nghiệm (không phải production).
-- Tất cả dữ liệu thử được rollback ở cuối. Nếu lỗi, chạy ROLLBACK rồi sửa nguyên nhân.
BEGIN;
SET LOCAL search_path TO public;
DO $$
DECLARE
    a uuid := gen_random_uuid();
    b uuid := gen_random_uuid();
    c uuid := gen_random_uuid();
    cat uuid; img_a uuid; img_b uuid;
    p uuid; p2 uuid; ex1 uuid; ex2 uuid; bad_post uuid;
    offer1 uuid; offer2 uuid; rev1 uuid; rev2 uuid; grp uuid; conv uuid; dm uuid; msg uuid;
    failed boolean;
BEGIN
    SELECT id INTO cat FROM categories WHERE code='TEXTBOOK';
    IF cat IS NULL THEN RAISE EXCEPTION 'Thiếu seed danh mục'; END IF;
    IF (SELECT count(*) FROM avatar_presets)<>6 THEN RAISE EXCEPTION 'Phải có đúng 6 avatar mặc định'; END IF;

    INSERT INTO users(id,email) VALUES (a,a::text||'@example.test'),(b,b::text||'@example.test'),(c,c::text||'@example.test');
    INSERT INTO profiles(user_id,display_name,public_email,student_code)
      VALUES (a,'Test A','contact@example.test','TEST-'||left(a::text,10));
    INSERT INTO profiles(user_id,display_name) VALUES (b,'Test B'),(c,'Test C');
    IF (SELECT avatar_preset_id FROM profiles WHERE user_id=a) IS NULL THEN
        RAISE EXCEPTION 'Chưa gán avatar mặc định';
    END IF;
    INSERT INTO media_assets(owner_id,object_key,original_filename,mime_type,byte_size,width_px,height_px)
      VALUES (a,'test/'||a::text||'.jpg','qa.jpg','image/jpeg',1000,1200,800) RETURNING id INTO img_a;
    INSERT INTO media_assets(owner_id,object_key,original_filename,mime_type,byte_size,width_px,height_px)
      VALUES (b,'test/'||b::text||'.jpg','qa.jpg','image/jpeg',1000,800,1200) RETURNING id INTO img_b;
    UPDATE profiles SET avatar_preset_id=NULL,avatar_media_id=img_a,avatar_x=20,avatar_y=80,
        cover_media_id=img_a,cover_x=75 WHERE user_id=a;
    IF NOT EXISTS(SELECT 1 FROM v_public_profiles WHERE user_id=a AND avatar_x=20 AND cover_x=75 AND public_email='contact@example.test') THEN
        RAISE EXCEPTION 'Sai dữ liệu hồ sơ ảnh';
    END IF;
    RAISE NOTICE 'PASS hồ sơ, avatar mặc định, tọa độ ảnh';

    -- Kiểm tra bài mua bán thiếu ảnh: trigger phải từ chối.
    failed:=false;
    BEGIN
        INSERT INTO posts(author_id,kind,title,body) VALUES(a,'LISTING','No photo test','Mô tả minh họa') RETURNING id INTO bad_post;
        INSERT INTO listings(post_id,category_id,kind,condition,price_vnd) VALUES(bad_post,cat,'SALE','GOOD',1000);
        SET CONSTRAINTS ALL IMMEDIATE;
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM LIKE 'Bài mua bán/trao đổi bắt buộc%' THEN failed:=true; ELSE RAISE; END IF;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Thiếu ảnh nhưng vẫn đăng được'; END IF;
    SET CONSTRAINTS ALL DEFERRED;

    INSERT INTO posts(author_id,kind,title,body) VALUES(a,'LISTING','Sách thử nghiệm','Mô tả minh họa') RETURNING id INTO p;
    INSERT INTO listings(post_id,category_id,kind,condition,price_vnd) VALUES(p,cat,'SALE','GOOD',65000);
    INSERT INTO post_media(post_id,media_id) VALUES(p,img_a);
    INSERT INTO posts(author_id,kind,body) VALUES(b,'SHARE','Bài chia sẻ thử nghiệm') RETURNING id INTO p2;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    INSERT INTO post_likes(post_id,user_id) VALUES(p,b);
    INSERT INTO post_bookmarks(post_id,user_id) VALUES(p,b);
    failed:=false;
    BEGIN
        INSERT INTO post_likes(post_id,user_id) VALUES(p,b);
    EXCEPTION WHEN unique_violation THEN failed:=true;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Lượt thích bị trùng'; END IF;
    IF (SELECT like_count FROM v_post_engagement WHERE post_id=p)<>1 THEN RAISE EXCEPTION 'Sai số lượt thích'; END IF;
    IF NOT EXISTS(SELECT 1 FROM v_marketplace WHERE id=p AND status='ACTIVE') THEN RAISE EXCEPTION 'Bài vật phẩm không hiện Marketplace'; END IF;
    RAISE NOTICE 'PASS bài đăng, ảnh bắt buộc và tương tác';

    INSERT INTO trade_offers(listing_id,proposer_id,amount_vnd,message) VALUES(p,b,65000,'Mua thử') RETURNING id INTO offer1;
    INSERT INTO trade_offers(listing_id,proposer_id,amount_vnd,message) VALUES(p,c,70000,'Mua thử khác') RETURNING id INTO offer2;
    UPDATE trade_offers SET status='ACCEPTED' WHERE id=offer1;
    IF (SELECT status FROM v_marketplace WHERE id=p)<>'RESERVED' THEN RAISE EXCEPTION 'Sai trạng thái giữ chỗ'; END IF;
    failed:=false;
    BEGIN
        UPDATE trade_offers SET status='ACCEPTED' WHERE id=offer2;
    EXCEPTION WHEN raise_exception OR unique_violation THEN failed:=true;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Cho phép giữ chỗ 2 lần'; END IF;
    UPDATE trade_offers SET proposer_confirmed_at=now() WHERE id=offer1;
    IF (SELECT display_status FROM v_trade_receipts WHERE id=offer1)<>'CONFIRMING' THEN RAISE EXCEPTION 'Sai trạng thái xác nhận'; END IF;
    UPDATE trade_offers SET owner_confirmed_at=now() WHERE id=offer1;
    IF (SELECT status FROM v_marketplace WHERE id=p)<>'COMPLETED' THEN RAISE EXCEPTION 'Chưa kết thúc giao dịch'; END IF;
    INSERT INTO trade_reviews(offer_id,reviewer_id,rating,body) VALUES(offer1,b,5,'Tốt');
    IF NOT EXISTS(SELECT 1 FROM v_trade_reviews WHERE offer_id=offer1 AND reviewed_user_id=a) THEN RAISE EXCEPTION 'Sai người được đánh giá'; END IF;
    failed:=false;
    BEGIN
        INSERT INTO trade_reviews(offer_id,reviewer_id,rating) VALUES(offer1,c,4);
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM LIKE 'Chỉ hai bên%' THEN failed:=true; ELSE RAISE; END IF;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Người ngoài được đánh giá giao dịch'; END IF;

    -- Cả 2 vật phẩm trong một giao dịch trao đổi đều phải được giữ chỗ.
    INSERT INTO posts(author_id,kind,title,body) VALUES(a,'LISTING','Đồ trao đổi A','Mô tả thử') RETURNING id INTO ex1;
    INSERT INTO listings(post_id,category_id,kind,condition,wanted_description) VALUES(ex1,cat,'EXCHANGE','GOOD','Sách');
    INSERT INTO post_media(post_id,media_id) VALUES(ex1,img_a);
    INSERT INTO posts(author_id,kind,title,body) VALUES(b,'LISTING','Đồ trao đổi B','Mô tả thử') RETURNING id INTO ex2;
    INSERT INTO listings(post_id,category_id,kind,condition,wanted_description) VALUES(ex2,cat,'EXCHANGE','GOOD','Sách');
    INSERT INTO post_media(post_id,media_id) VALUES(ex2,img_b);
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    INSERT INTO trade_offers(listing_id,proposer_id,offered_listing_id,message) VALUES(ex1,b,ex2,'Đổi A') RETURNING id INTO rev1;
    INSERT INTO trade_offers(listing_id,proposer_id,offered_listing_id,message) VALUES(ex2,a,ex1,'Đổi B') RETURNING id INTO rev2;
    UPDATE trade_offers SET status='ACCEPTED' WHERE id=rev1;
    IF (SELECT count(*) FROM trade_listing_claims WHERE offer_id=rev1)<>2 THEN RAISE EXCEPTION 'Thiếu giữ chỗ đối ứng'; END IF;
    failed:=false;
    BEGIN
        UPDATE trade_offers SET status='ACCEPTED' WHERE id=rev2;
    EXCEPTION WHEN raise_exception OR unique_violation THEN failed:=true;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Cho phép chấp nhận giao dịch đối ứng trùng'; END IF;
    UPDATE trade_offers SET status='CANCELLED' WHERE id=rev1;
    IF EXISTS(SELECT 1 FROM trade_listing_claims WHERE offer_id=rev1) THEN RAISE EXCEPTION 'Hủy chưa giải phóng giữ chỗ'; END IF;
    RAISE NOTICE 'PASS giao dịch mua bán, trao đổi, giữ chỗ, xác nhận, đánh giá';

    INSERT INTO community_groups(owner_id,title,topic,description) VALUES(a,'Nhóm thử','TEAM','Mô tả') RETURNING id INTO grp;
    SELECT id INTO conv FROM conversations WHERE group_id=grp;
    IF conv IS NULL OR NOT EXISTS(SELECT 1 FROM community_members WHERE group_id=grp AND user_id=a) THEN
        RAISE EXCEPTION 'Thiếu hội thoại hoặc chủ nhóm';
    END IF;
    failed:=false;
    BEGIN
        INSERT INTO messages(conversation_id,sender_id,body) VALUES(conv,c,'Không có quyền');
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM LIKE 'Người gửi không thuộc%' THEN failed:=true; ELSE RAISE; END IF;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Người ngoài gửi tin nhắn nhóm'; END IF;
    INSERT INTO community_members(group_id,user_id) VALUES(grp,b);
    INSERT INTO messages(conversation_id,sender_id,body) VALUES(conv,b,'Xin chào nhóm');
    INSERT INTO conversations(kind,direct_user_a_id,direct_user_b_id) VALUES('DIRECT',least(a,b),greatest(a,b)) RETURNING id INTO dm;
    INSERT INTO messages(conversation_id,sender_id,body,related_post_id,related_post_title_snapshot)
      VALUES(dm,b,'Hỏi về bài này',p,'Sách thử nghiệm') RETURNING id INTO msg;
    INSERT INTO messages(conversation_id,sender_id,body,reply_to_message_id) VALUES(dm,a,'Trả lời thử',msg);
    INSERT INTO conversation_reads(conversation_id,user_id,last_read_message_id) VALUES(dm,a,msg);
    INSERT INTO user_blocks(blocker_id,blocked_id) VALUES(a,b);
    failed:=false;
    BEGIN
        INSERT INTO messages(conversation_id,sender_id,body) VALUES(dm,b,'Không gửi được');
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM LIKE 'Không gửi được tin nhắn%' THEN failed:=true; ELSE RAISE; END IF;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Chặn người dùng không hiệu lực'; END IF;
    RAISE NOTICE 'PASS cộng đồng, chat, phản hồi bài đăng, trạng thái đọc, chặn';

    failed:=false;
    BEGIN
        INSERT INTO reports(reporter_id,reason,target_post_id,target_user_id) VALUES(c,'SPAM',p,a);
    EXCEPTION WHEN check_violation THEN failed:=true;
    END;
    IF NOT failed THEN RAISE EXCEPTION 'Một báo cáo có nhiều đối tượng'; END IF;
    INSERT INTO reports(reporter_id,reason,target_post_id,detail) VALUES(c,'SPAM',p,'Test');
    SET CONSTRAINTS ALL IMMEDIATE;
    RAISE NOTICE 'PASS báo cáo và toàn bộ ràng buộc';
    RAISE NOTICE 'ALL SMOKE TESTS PASSED (rollback dữ liệu thử nghiệm)';
END; $$;
ROLLBACK;
