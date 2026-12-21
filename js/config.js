/* Boogie & Burn — js/config.js
 * Constants and static data: Tailwind theme (hex colours), translations (I18N), storage keys, playlists,
 * workout/recipe tables, quiz data, Apple Health shortcut URL/name, tip tiers.
 * Loaded in <head> (right after the Tailwind CDN) so the Tailwind config is in place before Tailwind runs.
 * NOTE: the js/*.js files are classic scripts that share ONE global scope (they used to be one IIFE).
 * Load order matters: config -> state -> share -> workout -> app. */

/* ---- Tailwind theme (CDN config; must run right after cdn.tailwindcss.com) ---- */
if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    theme: {
      extend: {
        fontFamily: {
          display: ['"Playfair Display"', '"Noto Sans Thai"', 'Georgia', 'serif'],
          sans: ['"DM Sans"', '"Noto Sans Thai"', 'system-ui', '-apple-system', 'sans-serif'],
          mono: ['"Space Mono"', '"Noto Sans Thai"', 'monospace']
        },
        colors: {
          espresso: '#470B24',
          nocturnal: '#2C0616',
          abyss: '#1A030D',
          mahogany: '#750A0A',
          mahoganylight: '#8E1137',
          cream: '#F6EFE4',
          creamlight: '#FFF9F0',
          mustard: '#DA9413',
          crimson: '#8E1137',
          burnt: '#A22A0F',
          coral: '#808000',
          teal: '#115F78',
          deepteal: '#115F78',
          oxblood: '#5D2806',
          peach: '#E4C29F'
        }
      }
    }
  };
}

var I18N = {
  en: {
    add_homescreen: 'Add to Home Screen',
    tip_btn: 'Tip the Bartender',
    tip_short: '🍸 Tip',
    tip_kicker: 'Support The Lounge',
    tip_title: 'Tip the Bartender',
    tip_sub: 'Enjoying the workouts & playlists? Pick a round for the bartender!',
    copy_kbank: 'Copy KBank Acc',
    save_qr: 'Save QR PNG',
    welcome_sub: 'Step inside, pick your pour, and move at your own tempo.',
    btn_shuffle_title: 'Card Shuffle Lounge',
    btn_shuffle_sub: 'Shuffle the house deck',
    btn_menu_title: 'Full Menu List',
    btn_menu_sub: 'Browse by format & target',
    btn_bartender_title: 'Let the Bartender Choose',
    btn_bartender_sub: 'Answer 7 quick questions',
    btn_persona_title: 'Discover Your Lounge Persona',
    btn_persona_sub: '10 fun questions • Shareable result card',
    nav_lounge: 'Lounge',
    nav_shuffle: 'Shuffle',
    nav_full_list: 'Full List',
    nav_bartender: 'Bartender',
    nav_persona: 'Persona Quiz',
    nav_menu: 'Full Menu',
    energy_mood_label: 'Filter',
    all_moods: 'All Moods',
    mood_all: 'All',
    mood_energetic: 'Energetic',
    mood_active: 'Active',
    mood_neutral: 'Neutral',
    mood_lazy: 'Lazy',
    shuffling_pill: 'SHUFFLING THE HOUSE DECK...',
    shuffle_draw_cta: 'SHUFFLE & DRAW',
    shuffle_mini: 'Shuffle',
    share_btn: 'Share',
    share_link_copied: 'Link copied!',
    share_link_failed: 'Could not copy the link',
    share_pour_text: 'Try this pour at Boogie & Burn: {name}',
    log_apple_health: 'Log to Apple Health',
    health_handoff: 'Opening Shortcuts to log this workout…',
    health_get_shortcut: 'Get Shortcut',
    health_non_ios_note: 'Works on iPhone / iPad with the Shortcuts app.',
    health_need_ios: 'Open this receipt on your iPhone to log to Apple Health',
    health_shortcut_unset: 'Shortcut link is not set up yet',
    photo_crop_title: 'Crop & Zoom Photo',
    photo_crop_hint: 'Drag to move • pinch or slide to zoom',
    photo_zoom: 'Zoom',
    photo_rotate: 'Rotate',
    photo_reset: 'Reset',
    photo_apply: 'Apply Photo',
    photo_cancel: 'Cancel',
    photo_edit_btn: 'Edit',
    photo_not_image: 'That file is not an image. Please pick a photo.',
    photo_decode_fail: "This browser couldn't decode {fmt} photos. Please pick a JPG, PNG or WebP copy.",
    photo_applied: 'Photo attached to receipt!',
    pour_prefix: 'POUR',
    workout_details_btn: 'Workout Details • Swap, Muscles & Vibe',
    targets_label: 'Targets • Muscles & Stimulus',
    rec_label: 'Recommended For • Day Vibe',
    plus_round: '+1 Round',
    checklist_label: 'Movement Checklist',
    reset_btn: 'Reset',
    session_clock: 'Session Clock',
    count_up: 'Count Up',
    countdown: 'Countdown',
    presets_label: 'Presets:',
    ready_pour: 'READY TO POUR',
    get_ready_in: 'GET READY IN',
    in_progress: 'SESSION IN PROGRESS',
    session_paused: 'SESSION PAUSED',
    prep_label: 'Get-Ready Lead-In',
    prep_5: '5 Secs',
    prep_10: '10 Secs',
    prep_off: 'Off',
    start_session: 'START SESSION',
    pause_btn: 'PAUSE',
    resume_btn: 'RESUME',
    restart_btn: 'RESTART',
    slide_finish: 'SLIDE TO FINISH SESSION →',
    soundtrack_label: 'Lounge Playlist Shuffle',
    play_spotify: 'Shuffle Playlist',
    spin_another: 'Next Vibe',
    draw_another: 'Draw Another',
    deck_cover: 'Deck Cover',
    full_menu: 'Full Menu',
    house_menu: 'House Menu',
    back_lounge: '← Lounge',
    filter_format: 'Filter by Format',
    filter_energy: 'Filter by Energy',
    tap_pour: 'Tap any pour to open',
    bartender_kicker: 'Bespoke Pairing • 7 Questions',
    bartender_heading: 'Let the Bartender Choose',
    quiz_back: '← Back',
    bartender_pick_badge: 'Bartender’s Pick',
    pour_this: 'Pour This Workout',
    runner_ups: 'Two Runner-Up Pours',
    start_over: 'Start Over',
    persona_kicker: 'Lounge Diagnosis • 10 Questions',
    persona_heading: 'Your Boogie & Burn Persona',
    persona_share_hint: 'Tap Share Persona Card or press & hold the card above to send to friends:',
    share_persona_btn: 'Share Persona Card',
    save_persona_btn: 'Save Card PNG',
    persona_fb_pour_label: 'SIGNATURE MATCHED POUR',
    pour_matched_btn: 'Pour Your Matched Workout',
    retake_persona: 'Retake Persona Survey',
    bar_tab_closed: 'BAR TAB CLOSED',
    story_time: 'Time Logged',
    story_kcal: 'Est. Calories',
    story_stations: 'Stations Done',
    story_blocks: 'Rounds / Blocks',
    story_moves: 'Movements Served',
    story_note: '✦ Note From The Bartender ✦',
    take_photo: 'Take Photo',
    attach_photo: 'Attach Photo',
    story_hint: 'Tap Share to Stories or press & hold the image above:',
    share_stories: 'Share to Stories',
    save_png: 'Save Story PNG',
    shuffle_another: 'Shuffle Another',
    close_btn: 'Close',
    save_shortcut: 'Save App Shortcut',
    copy_link: 'Copy Link',
    install_now: 'Install App Now',
    ios_header: 'iPhone / iPad (Safari & Chrome)',
    ios_step_1: 'Open boogie-and-burn.netlify.app in Safari (or Chrome).',
    ios_step_2: 'Tap Share (□↑) — in newer Safari, tap ••• beside the address bar first, then Share.',
    ios_step_3: 'Scroll down and tap Add to Home Screen.',
    ios_step_4: 'Keep Open as Web App switched ON (if shown) and tap Add.',
    android_header: 'Android (Chrome)',
    android_step_1: 'Open boogie-and-burn.netlify.app in Chrome.',
    android_step_2: 'Tap the ⋮ Menu icon in the top-right corner.',
    android_step_3: 'Tap Add to Home screen or Install app, then confirm Add.',
    hs_already_installed: '✓ Already launched from your Home Screen!',
    hs_inapp_warning: 'Opened inside LINE, Instagram, or Facebook? Tap ⋮ or ⋯ and choose "Open in Safari / Chrome" first.',
    share_fb_kicker: 'Story & Social Handoff',
    share_fb_title: 'Post Your 9:16 Card',
    share_fb_reason: 'Your current browser view restricted the automatic OS share sheet. Save the 9:16 PNG below or open boogie-and-burn.netlify.app in Safari / Chrome for 1-tap Instagram sharing:',
    share_fb_step1: '1. Save 9:16 PNG Image',
    share_fb_step2: '2. Copy Caption & Link',
    share_fb_step3: '3. Open Instagram',
    save_img_kicker: 'Save To Camera Roll',
    done_btn: 'Done',
    btn_dash_title: 'Personal Dashboard & Logs',
    btn_dash_sub: 'Monthly stats, achievements, activity & mood logs',
    nav_dash: 'My Log',
    dash_heading: 'Personal Dashboard',
    dash_sessions_month: 'Sessions This Month',
    dash_kcal_month: 'Calories Burned',
    dash_theme_label: '✦ Main Theme of Monthly Workout',
    dash_daily_pulse_label: 'Monthly Daily Log Pulse',
    ach_kicker: 'Lounge Milestones',
    ach_heading: 'Achievements',
    period_week: 'Weekly',
    period_month: 'Monthly',
    period_year: 'Yearly',
    daily_kicker: 'Lifestyle & Recovery Tracker',
    daily_heading: 'Daily Activity & Mood Log',
    today_btn: 'Today',
    mood_log_label: '2) Mood Check-In',
    act_log_label: '1) Daily Activities (Tap to Toggle)',
    save_note_btn: 'Save',
    recent_daily_logs: 'Logged Days',
    hist_kicker: 'Completed Pours',
    hist_heading: 'Workout History',
    view_dashboard_btn: 'View Dashboard & History →',
    delete_btn: 'Delete',
    dash_hs_reminder_title: 'Important: Always Launch From Home Screen App',
    dash_hs_reminder_body: 'Add Boogie & Burn to your Home Screen and always open it directly from the Home Screen app icon (not from temporary browser tabs or LINE/Instagram links) to keep track of everything—your workout history, daily activities, moods, and achievements.',
    dash_hs_reminder_note2: '✦ Keep a safety copy or transfer logs between devices anytime with 1-tap Export / Import Backup below:',
    dash_hs_reminder_btn: 'How To',
    export_backup_btn: 'Export Backup',
    import_backup_btn: 'Import Backup',
    share_dash_btn: 'Share Dashboard',
    save_dash_btn: 'Save Snapshot PNG',
    preview_916_btn: '9:16',
    filter_tags: 'Filter by Tag',
    tag_beginner: 'Beginner Friendly',
    tag_zero_equip: 'Zero Equipment',
    chip_beginner: 'Beginner',
    chip_zero_equip: 'No Equipment',
    menu_empty: 'No pours match these filters yet—try switching one off.',
    mg_tags_label: 'Tags',
    clear_tags_btn: 'Clear Tags',
    shuffle_count: '{n} pours in the deck',
    shuffle_count_none: 'No exact matches — a close pour will be drawn',
    shuffle_relax_mood: 'No {mood} pours match {tags} — drawing a {tags} pour from any mood.',
    shuffle_relax_tags: 'No pours match {tags} — drawing from {mood} instead. Tap Clear Tags to reset.',
    bartender_exact_match: '98% Match',
    bartender_closest_match: 'Closest Match',
    bartender_fallback_note: 'No pour ticks every box ({tags}), so the bartender picked the closest match.',
    filter_area: 'Filter by Target Area',
    shuffle_area_label: 'Target Area',
    multi_hint: 'Tap to combine',
    filter_multi_hint: 'Pick several — any match in a row counts, and every row must match.',
    area_full: 'Full Body',
    area_lower: 'Lower Body',
    area_upper: 'Upper Body',
    area_core: 'Core & Mobility',
    area_cardio: 'Cardio',
    clear_filters_btn: 'Clear Filters',
    n_moods_sel: '{n} moods',
    n_areas_sel: '{n} areas',
    relax_group_mood: 'Energy Mood',
    relax_group_area: 'Target Area',
    relax_group_tags: 'Tags',
    shuffle_relax_generic: 'No pours match every filter — relaxing {dropped} to draw the closest pour. Tap Clear Filters to reset.',
    menu_count_all: '{n} Pours Listed',
    menu_count_filtered: '{n} of {total} Pours Listed',
    menu_empty_cta: 'Clear Filters',
    mood_multi_hint: 'Pick one or more',
    logs_show_all: 'Show all {n} days ▼',
    logs_show_less: 'Show less ▲',
    fav_filter: 'Favorites',
    fav_saved: 'Saved to Favorites',
    fav_removed: 'Removed from Favorites',
    fav_add_label: 'Save to Favorites',
    fav_remove_label: 'Remove from Favorites',
    fav_badge_label: 'Favorite',
    fav_empty: 'No favorite pours match yet—tap the ♥ on any workout card to save it.',
    nav_lounge_tip: 'Back to the Lounge (home)',
    start_short: 'START',
    start_warmup_btn: 'START WITH WARM UP',
    wu_picker_kicker: 'Warm-Up',
    wu_picker_title: 'Pick Your Warm-Up',
    wu_picker_sub: 'About 4 minutes to loosen up before the main pour.',
    cd_prompt_kicker: 'Pour Complete',
    cd_prompt_title: 'Cool down before you go?',
    cd_prompt_sub: 'Your main pour is already logged. A 5-minute unwind is optional.',
    cd_btn: 'COOL DOWN (5 MIN)',
    cd_skip_btn: 'SKIP TO RECEIPT',
    cd_picker_kicker: 'Cool-Down',
    cd_picker_title: 'Pick Your Cool-Down',
    cd_picker_sub: 'Slow holds to settle in. Your main workout stats stay exactly as logged.',
    best_match: 'BEST MATCH',
    min_short: '{n} MIN',
    phase_badge_wu: 'WARM-UP',
    phase_badge_cd: 'COOL-DOWN',
    phase_wu_banner: 'WARM-UP PREP • {n} MIN',
    phase_cd_banner: 'COOL-DOWN UNWIND • {n} MIN',
    phase_skip_main: 'Skip / Start Main Pour →',
    phase_finish_receipt: 'Finish & View Receipt',
    phase_close_wu: 'Close Warm-Up',
    phase_close_cd: 'Close Cool-Down',
    phase_live_move: 'Move {i}/{n}',
    phase_work: 'WORK',
    phase_hold: 'HOLD',
    phase_transition: 'TRANSITION',
    phase_side: 'Side {s}',
    phase_switch_toast: 'Switch sides',
    phase_unavailable: 'Warm-ups and cool-downs are not available offline right now.',
    phase_wu_done: 'Warm-up complete — nice and loose!',
    phase_cd_done: 'Cool-down complete — well poured!',
    nav_plans: '4-Week Plan',
    btn_plans_title: '4-Week Plans',
    btn_plans_sub: 'Guided presets with weekly progression',
    plans_title: '4-Week Plan',
    plans_sub: 'Anchor pours repeat each week so you can measure real progress.',
    plans_loading_fail: 'Plans could not load right now. Check your connection and try again.',
    plans_retry: 'Try Again',
    plans_tab_quick: 'Quick Match',
    plans_tab_browse: 'Browse All {n}',
    plans_step: 'Step {i} of 3',
    plans_q_freq: 'How many days a week can you train?',
    plans_q_goal: 'What is your goal?',
    plans_q_equip: 'What can you work with?',
    plans_back: 'Back',
    plans_restart: 'Start Over',
    plans_your_match: 'Your Match',
    plans_closest_match: 'Closest Match',
    plans_closest_note: 'No preset fits every answer exactly, so this is the closest one.',
    plans_activate: 'Activate Plan',
    plans_details: 'Details',
    plans_hide: 'Hide',
    plans_days_wk: '{n} days / week',
    plans_f_frequency: 'Frequency',
    plans_f_intensity: 'Intensity',
    plans_f_time: 'Time',
    plans_f_type: 'Type',
    plans_principles: 'Principles',
    plans_week1_preview: 'Week 1 Preview',
    plans_active_kicker: 'Your Active Plan',
    plans_overall: 'Overall Progress',
    plans_progress: '{done} / {total} days done',
    plans_week_n: 'Week {n}',
    plans_day_n: 'Day {n}',
    plans_est: '~{n} min',
    plans_target: 'Overload Target',
    plans_coach: 'Coach Note',
    plans_btn_warmup: 'Warm-Up',
    plans_btn_main: 'Main Pour',
    plans_btn_finisher: 'Finisher',
    plans_btn_cooldown: 'Cool-Down',
    plans_missing_pour: 'Not in your menu yet',
    plans_mark_done: 'Mark Day Done',
    plans_day_done: 'Day Done ✓',
    plans_switch: 'Switch / Reset Plan',
    plans_switch_confirm: 'Tap again to confirm reset',
    plans_activated: 'Plan activated — Week 1, Day 1 is ready.',
    plans_reset_done: 'Plan reset.',
    plans_autocheck: 'Plan day checked off ✓',
    plans_complete: '4-week plan complete — what a run!',
    plans_pour_missing_toast: 'That pour is not in your menu list yet.'
  },
  th: {
    add_homescreen: 'เพิ่มไปที่หน้าจอโฮม',
    tip_btn: 'ให้ทิปบาร์เทนเดอร์',
    tip_short: '🍸 ทิป',
    tip_kicker: 'สนับสนุนเลานจ์',
    tip_title: 'ให้ทิปบาร์เทนเดอร์',
    tip_sub: 'สนุกกับโปรแกรมและเพลย์ลิสต์ไหม? เลือกเลี้ยงแก้วให้บาร์เทนเดอร์ได้เลย!',
    copy_kbank: 'คัดลอกเลขบัญชี KBank',
    save_qr: 'บันทึกรูป QR',
    welcome_sub: 'ก้าวเข้ามา เลือกแก้วที่ใช่ แล้วขยับในจังหวะของคุณเอง',
    btn_shuffle_title: 'สุ่มไพ่ประจำเลานจ์',
    btn_shuffle_sub: 'สับสำรับเมนูของทางร้าน',
    btn_menu_title: 'รายการเมนูทั้งหมด',
    btn_menu_sub: 'เลือกดูตามรูปแบบและเป้าหมาย',
    btn_bartender_title: 'ให้บาร์เทนเดอร์เลือกให้',
    btn_bartender_sub: 'ตอบคำถามสั้นๆ 7 ข้อ',
    btn_persona_title: 'ทายบุคลิกสายเลานจ์ของคุณ',
    btn_persona_sub: '10 คำถามสนุกๆ • การ์ดผลลัพธ์แชร์ได้',
    nav_lounge: 'หน้าหลัก',
    nav_shuffle: 'สุ่มไพ่',
    nav_full_list: 'เมนูทั้งหมด',
    nav_bartender: 'บาร์เทนเดอร์',
    nav_persona: 'ทายบุคลิก',
    nav_menu: 'เมนูทั้งหมด',
    energy_mood_label: 'ตัวกรอง',
    all_moods: 'ทุกอารมณ์',
    mood_all: 'ทั้งหมด',
    mood_energetic: 'จัดเต็ม',
    mood_active: 'กระฉับกระเฉง',
    mood_neutral: 'สบายๆ',
    mood_lazy: 'ชิลล์เบาๆ',
    shuffling_pill: 'กำลังสับสำรับเมนูของร้าน...',
    shuffle_draw_cta: 'สับไพ่ & จั่วเลย',
    shuffle_mini: 'สุ่มใหม่',
    share_btn: 'แชร์ลิงก์',
    share_link_copied: 'คัดลอกลิงก์แล้ว!',
    share_link_failed: 'คัดลอกลิงก์ไม่สำเร็จ',
    share_pour_text: 'ลองเมนูนี้ที่ Boogie & Burn: {name}',
    log_apple_health: 'บันทึกลง Apple Health',
    health_handoff: 'กำลังเปิด Shortcuts เพื่อบันทึกการออกกำลังกาย…',
    health_get_shortcut: 'ดาวน์โหลด Shortcut',
    health_non_ios_note: 'ใช้ได้บน iPhone / iPad ที่มีแอป Shortcuts',
    health_need_ios: 'เปิดใบเสร็จนี้บน iPhone เพื่อบันทึกลง Apple Health',
    health_shortcut_unset: 'ยังไม่ได้ตั้งค่าลิงก์ Shortcut',
    photo_crop_title: 'ครอปและปรับขนาดรูป',
    photo_crop_hint: 'ลากเพื่อเลื่อน • บีบนิ้วหรือเลื่อนแถบเพื่อซูม',
    photo_zoom: 'ซูม',
    photo_rotate: 'หมุน',
    photo_reset: 'รีเซ็ต',
    photo_apply: 'ใช้รูปนี้',
    photo_cancel: 'ยกเลิก',
    photo_edit_btn: 'ครอป',
    photo_not_image: 'ไฟล์นี้ไม่ใช่รูปภาพ กรุณาเลือกรูปถ่าย',
    photo_decode_fail: 'เบราว์เซอร์นี้ไม่สามารถอ่านรูปแบบ {fmt} ได้ กรุณาเลือกไฟล์ JPG, PNG หรือ WebP แทน',
    photo_applied: 'แนบรูปลงใบเสร็จเรียบร้อย!',
    pour_prefix: 'แก้วที่',
    workout_details_btn: 'รายละเอียดโปรแกรม • ปรับท่า กล้ามเนื้อ & ฟีล',
    targets_label: 'เป้าหมาย • กล้ามเนื้อและระบบที่ฝึก',
    rec_label: 'เหมาะสำหรับ • ฟีลของวัน',
    plus_round: '+1 รอบ',
    checklist_label: 'เช็กลิสต์ท่าออกกำลังกาย',
    reset_btn: 'รีเซ็ต',
    session_clock: 'นาฬิกาจับเวลา',
    count_up: 'นับเดินหน้า',
    countdown: 'นับถอยหลัง',
    presets_label: 'เวลาด่วน:',
    ready_pour: 'พร้อมเริ่มเซสชัน',
    get_ready_in: 'เตรียมตัวใน',
    in_progress: 'กำลังออกกำลังกาย',
    session_paused: 'พักนาฬิกาชั่วคราว',
    prep_label: 'เวลานับถอยหลังก่อนเริ่ม',
    prep_5: '5 วิ',
    prep_10: '10 วิ',
    prep_off: 'ปิด',
    start_session: 'เริ่มเซสชัน',
    pause_btn: 'พักชั่วคราว',
    resume_btn: 'ทำต่อ',
    restart_btn: 'เริ่มใหม่',
    slide_finish: 'ปัดเพื่อจบเซสชัน →',
    soundtrack_label: 'เพลย์ลิสต์สุ่มเพลงประจำเลานจ์',
    play_spotify: 'สุ่มเปิดเพลย์ลิสต์',
    spin_another: 'สลับเพลย์ลิสต์',
    draw_another: 'สุ่มแก้วใหม่',
    deck_cover: 'หน้าสำรับไพ่',
    full_menu: 'เมนูทั้งหมด',
    house_menu: 'เมนูประจำร้าน',
    back_lounge: '← หน้าหลัก',
    filter_format: 'กรองตามรูปแบบ',
    filter_energy: 'กรองตามระดับพลังงาน',
    tap_pour: 'แตะเมนูเพื่อเปิดดู',
    bartender_kicker: 'จับคู่เมนูเฉพาะคุณ • 7 คำถาม',
    bartender_heading: 'ให้บาร์เทนเดอร์เลือกให้',
    quiz_back: '← ย้อนกลับ',
    bartender_pick_badge: 'เมนูแนะนำจากบาร์เทนเดอร์',
    pour_this: 'เลือกโปรแกรมแก้วนี้',
    runner_ups: 'อีก 2 เมนูรองที่น่าสนใจ',
    start_over: 'เริ่มตอบใหม่',
    persona_kicker: 'วินิจฉัยสไตล์เลานจ์ • 10 คำถาม',
    persona_heading: 'บุคลิก Boogie & Burn ของคุณ',
    persona_share_hint: 'แตะ แชร์การ์ดบุคลิก หรือกดค้างที่รูปด้านบนเพื่อส่งให้เพื่อน:',
    share_persona_btn: 'แชร์การ์ดบุคลิก',
    save_persona_btn: 'บันทึกรูปการ์ด',
    persona_fb_pour_label: 'เมนูออกกำลังกายคู่ใจของคุณ',
    pour_matched_btn: 'เริ่มเล่นเมนูที่ตรงกับคุณ',
    retake_persona: 'ทำแบบทดสอบใหม่อีกครั้ง',
    bar_tab_closed: 'ปิดบิลเซสชันแล้ว',
    story_time: 'เวลาที่ใช้',
    story_kcal: 'แคลอรีโดยประมาณ',
    story_stations: 'ท่าที่ทำเสร็จ',
    story_blocks: 'จำนวนรอบ / ช่วง',
    story_moves: 'ท่าออกกำลังกายที่ได้ทำ',
    story_note: '✦ ข้อความจากบาร์เทนเดอร์ ✦',
    take_photo: 'ถ่ายรูป',
    attach_photo: 'เลือกรูป',
    story_hint: 'แตะ แชร์ลงสตอรี่ หรือกดค้างที่รูปด้านบน:',
    share_stories: 'แชร์ลงสตอรี่',
    save_png: 'บันทึกรูปใบเสร็จ',
    shuffle_another: 'สุ่มโปรแกรมใหม่',
    close_btn: 'ปิด',
    save_shortcut: 'บันทึกทางลัดแอป',
    copy_link: 'คัดลอกลิงก์',
    install_now: 'ติดตั้งแอปทันที',
    ios_header: 'iPhone / iPad (Safari และ Chrome)',
    ios_step_1: 'เปิด boogie-and-burn.netlify.app ใน Safari (หรือ Chrome)',
    ios_step_2: 'แตะปุ่ม แชร์ (□↑) — ใน Safari รุ่นใหม่ให้แตะ ••• ข้างแถบที่อยู่เว็บก่อน แล้วเลือก แชร์',
    ios_step_3: 'เลื่อนลงแล้วแตะ เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)',
    ios_step_4: 'เปิดสวิตช์ เปิดเป็นเว็บแอป (Open as Web App) ไว้ แล้วแตะ เพิ่ม (Add)',
    android_header: 'Android (Chrome)',
    android_step_1: 'เปิด boogie-and-burn.netlify.app ในแอป Chrome',
    android_step_2: 'แตะไอคอนเมนู ⋮ ที่มุมขวาบน',
    android_step_3: 'เลือก เพิ่มไปยังหน้าจอโฮม หรือ ติดตั้งแอป แล้วกดยืนยัน',
    hs_already_installed: '✓ คุณกำลังเปิดใช้งานจากหน้าจอโฮมเรียบร้อยแล้ว!',
    hs_inapp_warning: 'เปิดลิงก์ผ่าน LINE, Instagram หรือ Facebook อยู่ใช่ไหม? แตะ ⋮ หรือ ⋯ แล้วเลือก "เปิดใน Safari / Chrome" ก่อนนะ',
    share_fb_kicker: 'แชร์ลงสตอรี่และโซเชียล',
    share_fb_title: 'โพสต์การ์ด 9:16 ของคุณ',
    share_fb_reason: 'เบราว์เซอร์นี้จำกัดการเปิดหน้าต่างแชร์อัตโนมัติ กรุณาบันทึกรูป PNG 9:16 ด้านล่าง หรือเปิด boogie-and-burn.netlify.app ใน Safari / Chrome เพื่อแชร์ลง Instagram ได้ทันที:',
    share_fb_step1: '1. บันทึกรูปภาพ PNG 9:16',
    share_fb_step2: '2. คัดลอกแคปชันและลิงก์',
    share_fb_step3: '3. เปิดแอป Instagram',
    save_img_kicker: 'บันทึกลงอัลบั้มรูป',
    done_btn: 'เสร็จสิ้น',
    btn_dash_title: 'แดชบอร์ดส่วนตัว & บันทึกประจำวัน',
    btn_dash_sub: 'สถิติรายเดือน รางวัลความสำเร็จ กิจกรรม & อารมณ์',
    nav_dash: 'สถิติฉัน',
    dash_heading: 'แดชบอร์ดส่วนตัว',
    dash_sessions_month: 'เซสชันที่เล่นเดือนนี้',
    dash_kcal_month: 'แคลอรีที่เผาผลาญ',
    dash_theme_label: '✦ ธีมหลักของการออกกำลังกายเดือนนี้',
    dash_daily_pulse_label: 'สรุปกิจกรรมและอารมณ์ประจำเดือน',
    ach_kicker: 'รางวัลความสำเร็จในเลานจ์',
    ach_heading: 'ความสำเร็จ (Achievements)',
    period_week: 'รายสัปดาห์',
    period_month: 'รายเดือน',
    period_year: 'รายปี',
    daily_kicker: 'บันทึกไลฟ์สไตล์และการพักฟื้น',
    daily_heading: 'บันทึกกิจกรรมและอารมณ์รายวัน',
    today_btn: 'วันนี้',
    mood_log_label: '2) เช็กอินอารมณ์วันนี้',
    act_log_label: '1) กิจกรรมประจำวัน (แตะเพื่อเลือก)',
    save_note_btn: 'บันทึก',
    recent_daily_logs: 'วันที่บันทึกไว้',
    hist_kicker: 'ประวัติโปรแกรมที่เล่นจบ',
    hist_heading: 'ประวัติการออกกำลังกาย',
    view_dashboard_btn: 'ดูแดชบอร์ดและประวัติทั้งหมด →',
    delete_btn: 'ลบ',
    dash_hs_reminder_title: 'สำคัญ: เปิดใช้งานจากแอปบนหน้าจอโฮมทุกครั้ง',
    dash_hs_reminder_body: 'เพิ่ม Boogie & Burn ลงในหน้าจอโฮม และเปิดใช้งานผ่านไอคอนแอปบนหน้าจอโฮมทุกครั้ง (หลีกเลี่ยงการเปิดผ่านแท็บชั่วคราวหรือลิงก์ใน LINE/Instagram) เพื่อบันทึกประวัติการออกกำลังกาย กิจกรรมรายวัน อารมณ์ และรางวัลความสำเร็จทั้งหมดอย่างต่อเนื่อง',
    dash_hs_reminder_note2: '✦ สำรองข้อมูลเก็บไว้หรือย้ายข้อมูลข้ามเครื่องได้ทุกเมื่อใน 1 แตะด้านล่าง:',
    dash_hs_reminder_btn: 'ดูวิธีเพิ่ม',
    export_backup_btn: 'ส่งออกข้อมูลสำรอง',
    import_backup_btn: 'นำเข้าข้อมูลสำรอง',
    share_dash_btn: 'แชร์แดชบอร์ด',
    save_dash_btn: 'บันทึกรูปสรุปผล',
    preview_916_btn: '9:16',
    filter_tags: 'กรองตามแท็ก',
    tag_beginner: 'มือใหม่เริ่มได้',
    tag_zero_equip: 'ไม่ใช้อุปกรณ์',
    chip_beginner: 'มือใหม่',
    chip_zero_equip: 'ไม่ใช้อุปกรณ์',
    menu_empty: 'ยังไม่มีเมนูที่ตรงกับตัวกรองนี้ ลองปิดตัวกรองบางอันดูนะ',
    mg_tags_label: 'แท็ก',
    clear_tags_btn: 'ล้างแท็ก',
    shuffle_count: '{n} เมนูในสำรับ',
    shuffle_count_none: 'ไม่มีเมนูที่ตรงทุกเงื่อนไข — จะสุ่มเมนูที่ใกล้เคียงที่สุดให้',
    shuffle_relax_mood: 'ไม่มีเมนู{mood}ที่ตรงกับ {tags} — สุ่มเมนู {tags} จากทุกระดับพลังงานแทน',
    shuffle_relax_tags: 'ไม่มีเมนูที่ตรงกับ {tags} — สุ่มจากเมนู{mood}แทน แตะ "ล้างแท็ก" เพื่อรีเซ็ต',
    bartender_exact_match: 'เข้ากัน 98%',
    bartender_closest_match: 'ใกล้เคียงที่สุด',
    bartender_fallback_note: 'ยังไม่มีเมนูที่ตรงทุกเงื่อนไข ({tags}) บาร์เทนเดอร์จึงเลือกเมนูที่ใกล้เคียงที่สุดให้',
    filter_area: 'กรองตามโซนกล้ามเนื้อ',
    shuffle_area_label: 'โซนกล้ามเนื้อ',
    multi_hint: 'แตะเลือกได้หลายอัน',
    filter_multi_hint: 'เลือกได้หลายอัน — แถวเดียวกันตรงอันใดอันหนึ่งก็ได้ แต่ทุกแถวต้องตรง',
    area_full: 'ทั่วร่างกาย',
    area_lower: 'ช่วงล่าง & ก้น',
    area_upper: 'ช่วงบน & แขน',
    area_core: 'แกนกลาง & ยืดเหยียด',
    area_cardio: 'คาร์ดิโอ',
    clear_filters_btn: 'ล้างตัวกรอง',
    n_moods_sel: '{n} ระดับ',
    n_areas_sel: '{n} โซน',
    relax_group_mood: 'ระดับพลังงาน',
    relax_group_area: 'โซนกล้ามเนื้อ',
    relax_group_tags: 'แท็ก',
    shuffle_relax_generic: 'ไม่มีเมนูที่ตรงทุกตัวกรอง — ผ่อนเงื่อนไข {dropped} เพื่อสุ่มเมนูที่ใกล้เคียงที่สุด แตะ "ล้างตัวกรอง" เพื่อรีเซ็ต',
    menu_count_all: 'แสดง {n} เมนู',
    menu_count_filtered: 'แสดง {n} จาก {total} เมนู',
    menu_empty_cta: 'ล้างตัวกรอง',
    mood_multi_hint: 'เลือกได้มากกว่าหนึ่ง',
    logs_show_all: 'ดูทั้งหมด {n} วัน ▼',
    logs_show_less: 'ย่อรายการ ▲',
    fav_filter: 'รายการโปรด',
    fav_saved: 'บันทึกในรายการโปรดแล้ว',
    fav_removed: 'ลบออกจากรายการโปรดแล้ว',
    fav_add_label: 'บันทึกในรายการโปรด',
    fav_remove_label: 'ลบออกจากรายการโปรด',
    fav_badge_label: 'รายการโปรด',
    fav_empty: 'ยังไม่มีเมนูโปรดที่ตรงกับตัวกรอง แตะไอคอน ♥ บนการ์ดโปรแกรมเพื่อบันทึกไว้',
    nav_lounge_tip: 'กลับหน้าหลัก (Lounge)',
    start_short: 'เริ่มเลย',
    start_warmup_btn: 'วอร์มอัพก่อนเริ่ม',
    wu_picker_kicker: 'วอร์มอัพ',
    wu_picker_title: 'เลือกวอร์มอัพของคุณ',
    wu_picker_sub: 'ประมาณ 4 นาทีเพื่ออุ่นร่างกายก่อนเริ่มเมนูหลัก',
    cd_prompt_kicker: 'จบเมนูหลักแล้ว',
    cd_prompt_title: 'คูลดาวน์ก่อนไปไหม?',
    cd_prompt_sub: 'บันทึกเมนูหลักของคุณเรียบร้อยแล้ว คูลดาวน์ 5 นาทีเป็นตัวเลือกเสริม',
    cd_btn: 'คูลดาวน์ (5 นาที)',
    cd_skip_btn: 'ข้ามไปที่ใบเสร็จ',
    cd_picker_kicker: 'คูลดาวน์',
    cd_picker_title: 'เลือกคูลดาวน์ของคุณ',
    cd_picker_sub: 'ยืดค้างช้าๆ เพื่อผ่อนคลาย สถิติเมนูหลักของคุณจะไม่เปลี่ยน',
    best_match: 'เหมาะที่สุด',
    min_short: '{n} นาที',
    phase_badge_wu: 'วอร์มอัพ',
    phase_badge_cd: 'คูลดาวน์',
    phase_wu_banner: 'เตรียมวอร์มอัพ • {n} นาที',
    phase_cd_banner: 'คูลดาวน์ผ่อนคลาย • {n} นาที',
    phase_skip_main: 'ข้าม / เริ่มเมนูหลัก →',
    phase_finish_receipt: 'จบและดูใบเสร็จ',
    phase_close_wu: 'ปิดวอร์มอัพ',
    phase_close_cd: 'ปิดคูลดาวน์',
    phase_live_move: 'ท่าที่ {i}/{n}',
    phase_work: 'ลุย',
    phase_hold: 'ค้างท่า',
    phase_transition: 'เปลี่ยนท่า',
    phase_side: 'ข้างที่ {s}',
    phase_switch_toast: 'สลับข้าง',
    phase_unavailable: 'ตอนนี้ยังใช้วอร์มอัพและคูลดาวน์แบบออฟไลน์ไม่ได้',
    phase_wu_done: 'วอร์มอัพเสร็จแล้ว ร่างกายพร้อมลุย!',
    phase_cd_done: 'คูลดาวน์เสร็จแล้ว เยี่ยมมาก!',
    nav_plans: 'โปรแกรม 4 สัปดาห์',
    btn_plans_title: 'โปรแกรมฝึก 4 สัปดาห์',
    btn_plans_sub: 'พรีเซ็ตพร้อมแผนไต่ระดับรายสัปดาห์',
    plans_title: 'โปรแกรม 4 สัปดาห์',
    plans_sub: 'ใช้เมนูหลักซ้ำทุกสัปดาห์ เพื่อวัดพัฒนาการได้จริง',
    plans_loading_fail: 'ตอนนี้โหลดโปรแกรมไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง',
    plans_retry: 'ลองอีกครั้ง',
    plans_tab_quick: 'จับคู่ด่วน',
    plans_tab_browse: 'ดูทั้งหมด {n} แบบ',
    plans_step: 'ขั้นตอน {i} จาก 3',
    plans_q_freq: 'ฝึกได้สัปดาห์ละกี่วัน?',
    plans_q_goal: 'เป้าหมายของคุณคืออะไร?',
    plans_q_equip: 'คุณมีอุปกรณ์แบบไหน?',
    plans_back: 'ย้อนกลับ',
    plans_restart: 'เริ่มใหม่',
    plans_your_match: 'โปรแกรมที่ตรงกับคุณ',
    plans_closest_match: 'ใกล้เคียงที่สุด',
    plans_closest_note: 'ไม่มีพรีเซ็ตที่ตรงทุกคำตอบพอดี นี่คือแบบที่ใกล้เคียงที่สุด',
    plans_activate: 'เริ่มโปรแกรมนี้',
    plans_details: 'รายละเอียด',
    plans_hide: 'ซ่อน',
    plans_days_wk: '{n} วัน / สัปดาห์',
    plans_f_frequency: 'ความถี่',
    plans_f_intensity: 'ความหนัก',
    plans_f_time: 'เวลา',
    plans_f_type: 'รูปแบบ',
    plans_principles: 'หลักการ',
    plans_week1_preview: 'ตัวอย่างสัปดาห์ที่ 1',
    plans_active_kicker: 'โปรแกรมที่กำลังใช้',
    plans_overall: 'ความคืบหน้ารวม',
    plans_progress: 'เสร็จแล้ว {done} / {total} วัน',
    plans_week_n: 'สัปดาห์ {n}',
    plans_day_n: 'วันที่ {n}',
    plans_est: '~{n} นาที',
    plans_target: 'เป้าหมายไต่ระดับ',
    plans_coach: 'โน้ตจากโค้ช',
    plans_btn_warmup: 'วอร์มอัพ',
    plans_btn_main: 'เมนูหลัก',
    plans_btn_finisher: 'ฟินิชเชอร์',
    plans_btn_cooldown: 'คูลดาวน์',
    plans_missing_pour: 'ยังไม่มีในเมนู',
    plans_mark_done: 'ทำเสร็จวันนี้แล้ว',
    plans_day_done: 'เสร็จแล้ว ✓',
    plans_switch: 'เปลี่ยน / รีเซ็ตโปรแกรม',
    plans_switch_confirm: 'แตะอีกครั้งเพื่อยืนยันการรีเซ็ต',
    plans_activated: 'เริ่มโปรแกรมแล้ว — สัปดาห์ 1 วันที่ 1 พร้อมลุย',
    plans_reset_done: 'รีเซ็ตโปรแกรมแล้ว',
    plans_autocheck: 'ติ๊กวันในโปรแกรมให้แล้ว ✓',
    plans_complete: 'จบโปรแกรม 4 สัปดาห์แล้ว เก่งมาก!',
    plans_pour_missing_toast: 'เมนูนี้ยังไม่อยู่ในรายการของคุณ'
  }
};

var HISTORY_STORAGE_KEY = 'boogie_burn_workout_history_v1';
var DAILY_LOGS_STORAGE_KEY = 'boogie_burn_daily_logs_v1';
var FAVORITES_STORAGE_KEY = 'boogie_burn_favorites_v1';
var ACTIVE_PLAN_STORAGE_KEY = 'boogie_burn_active_plan_v1';

var DAILY_ACTIVITIES = [
  { id: 'walking', icon: '🚶', en: 'Walking', th: 'เดินเล่น' },
  { id: 'running', icon: '🏃', en: 'Running', th: 'วิ่ง' },
  { id: 'drinking', icon: '🍸', en: 'Drinking', th: 'ดื่มสังสรรค์' },
  { id: 'resting', icon: '🛋️', en: 'Resting', th: 'พักผ่อน' },
  { id: 'meditation', icon: '🧘', en: 'Meditation', th: 'นั่งสมาธิ' },
  { id: 'yoga', icon: '🪷', en: 'Yoga', th: 'โยคะ' },
  { id: 'traveling', icon: '✈️', en: 'Traveling', th: 'เดินทาง' },
  { id: 'cycling', icon: '🚴', en: 'Cycling', th: 'ปั่นจักรยาน' },
  { id: 'swimming', icon: '🏊', en: 'Swimming', th: 'ว่ายน้ำ' },
  { id: 'strength', icon: '🏋️', en: 'Lifting', th: 'เวทเทรนนิ่ง' },
  { id: 'dancing', icon: '🪩', en: 'Dancing', th: 'เต้น / แดนซ์' },
  { id: 'stretching', icon: '🤸', en: 'Stretching', th: 'ยืดเหยียด' },
  { id: 'sauna', icon: '♨️', en: 'Sauna / Spa', th: 'ซาวน่า / สปา' },
  { id: 'hydration', icon: '💧', en: 'Hydration 2L+', th: 'ดื่มน้ำครบ 2 ลิตร' },
  { id: 'cooking', icon: '🥗', en: 'Clean Meal', th: 'ทำอาหารคลีน' },
  { id: 'party', icon: '🎉', en: 'Night Out', th: 'ปาร์ตี้สังสรรค์' },
  { id: 'reading', icon: '📚', en: 'Reading', th: 'อ่านหนังสือ' },
  { id: 'outdoors', icon: '🌿', en: 'Nature Walk', th: 'เที่ยวธรรมชาติ' }
];

var DAILY_MOODS = [
  { id: 'electric', icon: '⚡', en: 'Electric', th: 'คึกคัก' },
  { id: 'joyful', icon: '🥂', en: 'Joyful', th: 'แฮปปี้' },
  { id: 'groovy', icon: '🪩', en: 'Groovy', th: 'สนุกสุดเหวี่ยง' },
  { id: 'focused', icon: '🎯', en: 'Focused', th: 'มีสมาธิ' },
  { id: 'grateful', icon: '✨', en: 'Grateful', th: 'อิ่มเอมใจ' },
  { id: 'chill', icon: '🌿', en: 'Chill', th: 'สบายๆ' },
  { id: 'cozy', icon: '☕', en: 'Cozy', th: 'อบอุ่นผ่อนคลาย' },
  { id: 'sore', icon: '💪', en: 'Post-Burn Sore', th: 'เมื่อยล้ากล้ามเนื้อ' },
  { id: 'tired', icon: '🌙', en: 'Tired', th: 'เหนื่อยล้า' },
  { id: 'sleepy', icon: '😴', en: 'Sleepy', th: 'ง่วงนอน' },
  { id: 'stressed', icon: '🔥', en: 'Stressed', th: 'เครียด' },
  { id: 'anxious', icon: '🌊', en: 'Overwhelmed', th: 'กังวลใจ' },
  // Positive / high
  { id: 'motivated', icon: '🚀', en: 'Motivated', th: 'มีไฟ' },
  { id: 'proud', icon: '🏆', en: 'Proud', th: 'ภูมิใจ' },
  { id: 'playful', icon: '🎈', en: 'Playful', th: 'ขี้เล่น' },
  { id: 'inspired', icon: '💡', en: 'Inspired', th: 'มีแรงบันดาลใจ' },
  { id: 'refreshed', icon: '🍋', en: 'Refreshed', th: 'สดชื่น' },
  // Neutral / calm
  { id: 'peaceful', icon: '🕊️', en: 'Peaceful', th: 'สงบใจ' },
  { id: 'meh', icon: '😐', en: 'Meh / Flat', th: 'เฉยๆ เนือยๆ' },
  { id: 'distracted', icon: '🌀', en: 'Distracted', th: 'วอกแวก' },
  // Low / heavy
  { id: 'burnedout', icon: '🕯️', en: 'Burned Out', th: 'หมดไฟ' },
  { id: 'irritable', icon: '😤', en: 'Irritable', th: 'หงุดหงิด' },
  { id: 'lonely', icon: '🌃', en: 'Lonely', th: 'เหงา' },
  { id: 'lowdown', icon: '🌧️', en: 'Low / Down', th: 'เศร้า/ดาวน์' }
];

var DAILY_LOG_COLLAPSE_LIMIT = 5;

var PLAYLIST_VOL_1 = 'https://open.spotify.com/playlist/5fxJJPn6cS3ce2R1JLfSea?si=QMZF0X2tTeeWBmi67VU66A&utm_source=copy-link&pi=0z_Td-e5QQGbs';
var PLAYLIST_VOL_2 = 'https://open.spotify.com/playlist/6nuJEmMgtkmclZWGWI2bO9?si=-KerfDQYQ0ujCehFTXpiNQ&utm_source=copy-link&pi=jnHxl7oJR3OPp';
var PLAYLIST_VOL_3 = 'https://open.spotify.com/playlist/7p6PpFaRwXA82gah0lujeM?si=LM-yFkMhT2Kyc9f2Ar0Gqg&utm_source=copy-link&pi=gpWHOzntTNysC';
var PLAYLIST_VOL_4 = 'https://open.spotify.com/playlist/1eMCSZt14uYeAxa0soNHFC?si=poMj-hiYT62G-aXqx5-KuQ&utm_source=copy-link&pi=2K5JUR80SmeQP';
var PLAYLIST_VOL_5 = 'https://open.spotify.com/playlist/4AxuGLUxR9pCx4yWBmd5u2?si=429a058131324af6';
var PLAYLIST_VOL_6 = 'https://open.spotify.com/playlist/6joFv70rMQHv0kcZEjnZw3?si=d98ff48d329c49b2';
var PLAYLIST_VOL_7 = 'https://open.spotify.com/playlist/1GItObldTDFy4KOAavKrbg?si=f438586ea9e64ee7';

var ALL_HOUSE_PLAYLISTS = [
  {
    title: 'Boogie & Burn • Vol. 1 (High-Voltage)',
    titleTh: 'Boogie & Burn • ชุดที่ 1 (จัดเต็มเร้าใจ)',
    artist: 'Spotify Playlist 01 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 01 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 01',
    bpm: 'Peak-hour disco & funk energy • Tap Shuffle in Spotify',
    bpmTh: 'จัดเต็มจังหวะดิสโก้ฟังก์ • กดสุ่มเพลง (Shuffle) ใน Spotify ได้เลย',
    url: PLAYLIST_VOL_1
  },
  {
    title: 'Boogie & Burn • Vol. 2 (Steady Groove)',
    titleTh: 'Boogie & Burn • ชุดที่ 2 (จังหวะพริ้วต่อเนื่อง)',
    artist: 'Spotify Playlist 02 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 02 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 02',
    bpm: 'Feel-good boogie & soul-funk rotation • Shuffle on',
    bpmTh: 'บูกี้และโซลฟังก์จังหวะกำลังดี • เปิดสุ่มเพลงใน Spotify',
    url: PLAYLIST_VOL_2
  },
  {
    title: 'Boogie & Burn • Vol. 3 (Golden Hour)',
    titleTh: 'Boogie & Burn • ชุดที่ 3 (โกลเด้นอาวร์สบายๆ)',
    artist: 'Spotify Playlist 03 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 03 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 03',
    bpm: 'Smooth retro bounce & night-groove mix • Shuffle on',
    bpmTh: 'กรูฟเรโทรไหลลื่นกำลังสบาย • เปิดสุ่มเพลงใน Spotify',
    url: PLAYLIST_VOL_3
  },
  {
    title: 'Boogie & Burn • Vol. 4 (Easy Lounge)',
    titleTh: 'Boogie & Burn • ชุดที่ 4 (ชิลล์ผ่อนคลาย)',
    artist: 'Spotify Playlist 04 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 04 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 04',
    bpm: 'Warm soul & breezy disco-lounge flow • Shuffle on',
    bpmTh: 'โซลอบอุ่นและดิสโก้ฟังสบาย • เปิดสุ่มเพลงใน Spotify',
    url: PLAYLIST_VOL_4
  },
  {
    title: 'Boogie & Burn • Vol. 5 (Velvet Club)',
    titleTh: 'Boogie & Burn • ชุดที่ 5 (เวลเวตคลับ)',
    artist: 'Spotify Playlist 05 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 05 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 05',
    bpm: 'Velvet Club mood • Tap Shuffle in Spotify',
    bpmTh: 'บรรยากาศเวลเวตคลับ • กดสุ่มเพลง (Shuffle) ใน Spotify',
    url: PLAYLIST_VOL_5
  },
  {
    title: 'Boogie & Burn • Vol. 6 (Midnight Funk)',
    titleTh: 'Boogie & Burn • ชุดที่ 6 (มิดไนท์ฟังก์)',
    artist: 'Spotify Playlist 06 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 06 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 06',
    bpm: 'Midnight Funk mood • Tap Shuffle in Spotify',
    bpmTh: 'บรรยากาศมิดไนท์ฟังก์ • กดสุ่มเพลง (Shuffle) ใน Spotify',
    url: PLAYLIST_VOL_6
  },
  {
    title: 'Boogie & Burn • Vol. 7 (After-Hours Groove)',
    titleTh: 'Boogie & Burn • ชุดที่ 7 (อาฟเตอร์อาวร์กรูฟ)',
    artist: 'Spotify Playlist 07 • Shuffle Mode',
    artistTh: 'เพลย์ลิสต์ Spotify 07 • โหมดสุ่มเพลง',
    genre: 'PLAYLIST 07',
    bpm: 'After-Hours Groove mood • Tap Shuffle in Spotify',
    bpmTh: 'บรรยากาศอาฟเตอร์อาวร์กรูฟ • กดสุ่มเพลง (Shuffle) ใน Spotify',
    url: PLAYLIST_VOL_7
  }
];

var SOUNDTRACKS = {
  Energetic: [ALL_HOUSE_PLAYLISTS[0], ALL_HOUSE_PLAYLISTS[1], ALL_HOUSE_PLAYLISTS[2], ALL_HOUSE_PLAYLISTS[3], ALL_HOUSE_PLAYLISTS[4], ALL_HOUSE_PLAYLISTS[5], ALL_HOUSE_PLAYLISTS[6]],
  Active:    [ALL_HOUSE_PLAYLISTS[1], ALL_HOUSE_PLAYLISTS[0], ALL_HOUSE_PLAYLISTS[2], ALL_HOUSE_PLAYLISTS[3], ALL_HOUSE_PLAYLISTS[4], ALL_HOUSE_PLAYLISTS[5], ALL_HOUSE_PLAYLISTS[6]],
  Neutral:   [ALL_HOUSE_PLAYLISTS[2], ALL_HOUSE_PLAYLISTS[1], ALL_HOUSE_PLAYLISTS[3], ALL_HOUSE_PLAYLISTS[0], ALL_HOUSE_PLAYLISTS[4], ALL_HOUSE_PLAYLISTS[5], ALL_HOUSE_PLAYLISTS[6]],
  Lazy:      [ALL_HOUSE_PLAYLISTS[3], ALL_HOUSE_PLAYLISTS[2], ALL_HOUSE_PLAYLISTS[1], ALL_HOUSE_PLAYLISTS[0], ALL_HOUSE_PLAYLISTS[4], ALL_HOUSE_PLAYLISTS[5], ALL_HOUSE_PLAYLISTS[6]]
};

var MODE_GUIDES = {
  en: {
    'FOR TIME': 'Complete all listed reps as fast as possible with good form.',
    'AMRAP': 'Complete as many rounds and reps as possible before time expires.',
    'EMOM': 'Start the listed work at the top of each minute and rest for the remainder.',
    'TABATA': 'Work hard for 30 seconds, rest 15 seconds, and rotate through each station.',
    'WARM-UP FLOW': 'Move through each drill smoothly (usually 45 seconds), then take a 15-second transition. Keep it easy and full-range.',
    'COOL-DOWN': 'Hold each stretch for about 60 seconds and switch sides at 30 seconds for (L&R) moves. Breathe slowly and never force it.'
  },
  th: {
    'FOR TIME': 'ทำจำนวนครั้งทั้งหมดที่กำหนดให้เสร็จเร็วที่สุดโดยรักษาฟอร์มที่ถูกต้อง',
    'AMRAP': 'ทำวนซ้ำให้ได้จำนวนรอบและครั้งมากที่สุดภายในเวลาที่กำหนด',
    'EMOM': 'เริ่มทำท่าที่กำหนดทุกต้นนาที แล้วพักในเวลาที่เหลือของนาทีนั้น',
    'TABATA': 'ออกแรงเต็มที่ 30 วินาที พัก 15 วินาที และสลับเวียนไปตามแต่ละสถานี',
    'WARM-UP FLOW': 'ทำแต่ละท่าอย่างนุ่มนวล (ปกติ 45 วินาที) แล้วพักเปลี่ยนท่า 15 วินาที ขยับสบายๆ เต็มช่วงการเคลื่อนไหว',
    'COOL-DOWN': 'ยืดค้างแต่ละท่าประมาณ 60 วินาที และสลับข้างที่ 30 วินาทีสำหรับท่า (ซ้าย-ขวา) หายใจช้าๆ ไม่ฝืนดึง'
  }
};

var BARTENDER_COMPLIMENTS = {
  en: [
    'Top-shelf pacing—you made that pour look effortless.',
    'Smooth form from the first rep to the final garnish.',
    'House record energy. The lounge is officially yours.',
    'Cleanest footwork on the dance floor tonight.',
    'Shaken, stirred, and conquered without spilling a drop.'
  ],
  th: [
    'จังหวะดีระดับท็อปเชลฟ์ ดูพริ้วและแข็งแรงสุดๆ!',
    'ฟอร์มสวยตั้งแต่ครั้งแรกจนจบแก้วสุดท้ายเลยครับ',
    'พลังงานล้นเลานจ์ คืนนี้ฟลอร์นี้เป็นของคุณแล้ว!',
    'สเต็ปเป๊ะและคุมจังหวะได้เนียนกริบทุกท่า',
    'เขย่าและเบิร์นได้ครบเครื่องแบบไม่มีตกหล่นเลยครับ'
  ]
};

var CORE_WORKOUTS = [
  {
    id: 'old-fashioned',
    num: '01',
    name: 'Old Fashioned',
    mode: 'FOR TIME',
    energy: 'Active',
    minTime: 35,
    defaultTargetMins: 35,
    subtitle: 'Classic December Rush • 315 Total Reps',
    glass: 'rocks',
    muscles: 'Glutes, Quads, Upper Back, Core',
    stimulus: '3-Plane Strength-Endurance',
    vibe: 'Well-fueled days with 35–45 mins to hit every movement plane',
    swapNote: 'Optional Swap: Sub Standing Hip Abductions with Lateral Band Walks or Side Plank Hip Lifts.',
    banner: 'For time (partition reps as you like):',
    moves: [
      '45 Goblet Squats',
      '45 Gorilla Rows (L&R)',
      '45 Hip Thrusts',
      '45 Lateral Raises',
      '45 Weighted Standing Hip Abductions (L&R)',
      '45 Leg Drop + Hip Raises',
      '45 Russian Twists (L&R)'
    ]
  },
  {
    id: 'negroni',
    num: '02',
    name: 'Negroni',
    mode: 'FOR TIME',
    energy: 'Energetic',
    minTime: 40,
    defaultTargetMins: 40,
    subtitle: 'Full-Body Push/Pull • 315 Total Reps',
    glass: 'negroni',
    muscles: 'Chest, Lats, Glutes, Quads, Abs',
    stimulus: 'Upper Push/Pull & Lower Volume',
    vibe: 'High-energy days when you want balanced chest, back & glute volume',
    swapNote: 'Optional Swap: Sub Pull-overs with Bent-Over DB Rows or Resistance Band Pulldowns.',
    banner: 'For time (partition reps as you like):',
    moves: [
      '45 Goblet Squats',
      '45 DB Pull-overs',
      '45 Hip Thrusts',
      '45 Gorilla Rows (L&R)',
      '45 Push-ups',
      '45 Weighted Standing Hip Abductions (L&R)',
      '45 Elevated Crunches'
    ]
  },
  {
    id: 'spicy-margarita',
    num: '03',
    name: 'Spicy Margarita',
    mode: 'AMRAP',
    energy: 'Energetic',
    minTime: 15,
    defaultTargetMins: 21,
    subtitle: 'Descending Ladder • 54 Reps / Round',
    glass: 'coupe',
    muscles: 'Full Body, Posterior Chain, Core',
    stimulus: 'Metabolic Conditioning',
    vibe: 'Fast, spicy sweat session when you want maximum burn in ~20 mins',
    swapNote: 'Optional Swap: Choose either the low-impact or explosive option on each line mid-round.',
    banner: 'AMRAP — As Many Rounds As Possible:',
    formatOptions: [
      { label: '15 Min', mins: 15 },
      { label: '21 Min', mins: 21 },
      { label: '27 Min', mins: 27 },
      { label: '35 Min', mins: 35 }
    ],
    moves: [
      '18 Sit-ups or Leg Drops',
      '15 Goblet Squats or KB Swings',
      '12 Push-ups or Overhead Presses',
      '9 Burpees or Jumping Squats'
    ]
  },
  {
    id: 'espresso-martini',
    num: '04',
    name: 'Espresso Martini',
    mode: 'EMOM',
    energy: 'Active',
    minTime: 15,
    defaultTargetMins: 15,
    subtitle: 'Ascending 1-2-3-4 • 10 Reps / Min',
    glass: 'martini',
    muscles: 'Shoulders, Quads, Hamstrings, Core',
    stimulus: 'Threshold Pace & Built-in Rest',
    vibe: 'Time-crunched days with 15–20 mins needing crisp pacing & ~25s rest/min',
    swapNote: 'Optional Mid-Session Swap: After halfway, sub Burpees with DB Rows and Squat-to-Press with RDL-to-Drop-Squats.',
    banner: 'Every Minute On The Minute (EMOM):',
    formatOptions: [
      { label: '15 Min', mins: 15 },
      { label: '20 Min', mins: 20 },
      { label: '25 Min', mins: 25 },
      { label: '30 Min', mins: 30 }
    ],
    moves: [
      '1 Push-up',
      '2 Burpees (or Bent-Over DB Rows)',
      '3 DB Squat-to-Press (or RDL-to-Drop-Squats)',
      '4 Sit-ups'
    ]
  },
  {
    id: 'moscow-mule',
    num: '05',
    name: 'Moscow Mule',
    mode: 'AMRAP',
    energy: 'Neutral',
    minTime: 20,
    defaultTargetMins: 25,
    subtitle: 'Modular Condo Flow • 48 Reps / Round',
    glass: 'highball',
    muscles: 'Unilateral Legs, Back/Chest, Core',
    stimulus: 'Auto-Regulated Hypertrophy',
    vibe: 'Mid-week days when soreness is uneven and you want to swap moves freely',
    swapNote: 'Optional Swap: Switch between unilateral lunges and hinge patterns on any round.',
    banner: 'AMRAP — Modular Rounds:',
    formatOptions: [
      { label: '20 Min', mins: 20 },
      { label: '25 Min', mins: 25 },
      { label: '30 Min', mins: 30 },
      { label: '35 Min', mins: 35 }
    ],
    moves: [
      '12 Bulgarian Split Squats or Romanian Deadlifts',
      '12 Bent-Over DB Rows or Push-ups',
      '12 Lateral Raises or Glute Bridges',
      '12 Leg Drop + Hip Raises'
    ]
  },
  {
    id: 'chamomile-highball',
    num: '06',
    name: 'Chamomile Highball',
    mode: 'EMOM',
    energy: 'Lazy',
    minTime: 16,
    defaultTargetMins: 20,
    subtitle: 'Zero-Impact Restorative • 4-Min Rotation',
    glass: 'highball',
    muscles: 'Glutes, Upper Back, Deep Core',
    stimulus: 'Active Recovery & Tempo Control',
    vibe: 'Low-battery or post-work evenings with zero jumping & zero clock stress',
    swapNote: 'Optional Swap: Keep weights light or bodyweight-only and focus on slow 3-second lowering.',
    banner: 'EMOM — Rotate 1 Station Per Minute:',
    formatOptions: [
      { label: '16 Min', mins: 16 },
      { label: '20 Min', mins: 20 },
      { label: '24 Min', mins: 24 },
      { label: '28 Min', mins: 28 }
    ],
    moves: [
      'Min 1: 12 Romanian Deadlifts (3s tempo)',
      'Min 2: 15 Glute Bridges + 10s Top Squeeze',
      'Min 3: 12 Single-Arm DB Rows (6/side)',
      'Min 4: 35s Forearm Plank or Dead Bugs'
    ]
  },
  {
    id: 'french-75',
    num: '07',
    name: 'French 75',
    mode: 'TABATA',
    energy: 'Energetic',
    minTime: 6,
    defaultTargetMins: 12,
    subtitle: '30s Work / 15s Rest • Sparkling Intervals',
    glass: 'flute',
    muscles: 'Quads, Shoulders, Heart & Core',
    stimulus: 'Anaerobic Power & VO2 Max',
    vibe: 'Short, effervescent bursts when you want fast cardio euphoria',
    swapNote: 'Optional Swap: Step back instead of jumping on squat thrusts to protect knees.',
    banner: 'Tabata (30s Work / 15s Rest — Rotate Stations):',
    formatOptions: [
      { label: '8 Brackets', mins: 6, brackets: 8 },
      { label: '12 Brackets', mins: 9, brackets: 12 },
      { label: '16 Brackets', mins: 12, brackets: 16 },
      { label: '20 Brackets', mins: 15, brackets: 20 }
    ],
    moves: [
      'Station 1: Jump Squats (or Fast Air Squats)',
      'Station 2: Alternating DB Snatches',
      'Station 3: Mountain Climbers',
      'Station 4: Plank Shoulder Taps'
    ]
  },
  {
    id: 'aperol-spritz',
    num: '08',
    name: 'Aperol Spritz',
    mode: 'FOR TIME',
    energy: 'Neutral',
    minTime: 25,
    defaultTargetMins: 25,
    subtitle: '21-15-9 Sunny Chipper • 180 Total Reps',
    glass: 'spritz',
    muscles: 'Full Body, Glutes, Shoulders, Core',
    stimulus: 'Classic Descending Chipper',
    vibe: 'Golden-hour energy when you want a crisp 20–25 min descending ladder',
    swapNote: 'Optional Swap: Sub Thrusters with Front Squats + Strict Press if shoulders fatigue.',
    banner: '21-15-9 Reps For Time:',
    moves: [
      '21-15-9 DB Thrusters',
      '21-15-9 Kettlebell or DB Swings',
      '21-15-9 Push-ups',
      '21-15-9 V-Ups or Bicycle Crunches'
    ]
  },
  {
    id: 'whiskey-sour',
    num: '09',
    name: 'Whiskey Sour',
    mode: 'EMOM',
    energy: 'Active',
    minTime: 18,
    defaultTargetMins: 18,
    subtitle: 'Odd / Even Alternating • 18–20 Reps / Min',
    glass: 'rocks',
    muscles: 'Posterior Chain, Chest, Obliques',
    stimulus: 'Alternating Strength Density',
    vibe: 'Structured, rhythmic session where every minute switches stimulus',
    swapNote: 'Optional Swap: Sub KB Swings with Heavy DB Romanian Deadlifts.',
    banner: 'EMOM — Alternate Odd & Even Minutes:',
    formatOptions: [
      { label: '14 Min', mins: 14 },
      { label: '18 Min', mins: 18 },
      { label: '22 Min', mins: 22 },
      { label: '26 Min', mins: 26 }
    ],
    moves: [
      'Odd Min: 12 KB Swings + 6 Push-ups',
      'Even Min: 10 Reverse Lunges + 10 Russian Twists'
    ]
  },
  {
    id: 'mojito',
    num: '10',
    name: 'Mojito',
    mode: 'TABATA',
    energy: 'Active',
    minTime: 9,
    defaultTargetMins: 12,
    subtitle: '30s Work / 15s Rest • Mint-Fresh Core & Legs',
    glass: 'highball',
    muscles: 'Legs, Glutes, Core, Upper Back',
    stimulus: 'Crisp Interval Conditioning',
    vibe: 'Refreshing afternoon pick-me-up with balanced lower-body & core burn',
    swapNote: 'Optional Swap: Hold a single dumbbell at chest height during lunges for extra load.',
    banner: 'Tabata (30s Work / 15s Rest — Rotate Stations):',
    formatOptions: [
      { label: '8 Brackets', mins: 6, brackets: 8 },
      { label: '12 Brackets', mins: 9, brackets: 12 },
      { label: '16 Brackets', mins: 12, brackets: 16 },
      { label: '20 Brackets', mins: 15, brackets: 20 }
    ],
    moves: [
      'Station 1: Alternating Reverse Lunges',
      'Station 2: Bent-Over DB Rows',
      'Station 3: Bicycle Crunches',
      'Station 4: High Knees or Marching Punches'
    ]
  },
  {
    id: 'paloma',
    num: '11',
    name: 'Paloma',
    mode: 'AMRAP',
    energy: 'Lazy',
    minTime: 15,
    defaultTargetMins: 18,
    subtitle: 'Easy-Going Flow • 44 Reps / Round',
    glass: 'highball',
    muscles: 'Hips, Glutes, Shoulders, Mobility',
    stimulus: 'Low-Impact Joint Mobility & Flow',
    vibe: 'Gentle movement day when you want to loosen tight hips and shoulders',
    swapNote: 'Optional Swap: Move smoothly without rushing—treat every round like active stretching.',
    banner: 'AMRAP — Smooth & Steady Pace:',
    formatOptions: [
      { label: '12 Min', mins: 12 },
      { label: '15 Min', mins: 15 },
      { label: '18 Min', mins: 18 },
      { label: '24 Min', mins: 24 }
    ],
    moves: [
      '12 Bodyweight Good Mornings',
      '12 Glute Bridges',
      '10 Band Pull-Aparts or Y-T-W Raises',
      '10 Dead Bugs (5/side)'
    ]
  },
  {
    id: 'manhattan',
    num: '12',
    name: 'Manhattan',
    mode: 'FOR TIME',
    energy: 'Neutral',
    minTime: 25,
    defaultTargetMins: 28,
    subtitle: '4 Rounds After-Hours • 240 Total Reps',
    glass: 'martini',
    muscles: 'Full Body, Posterior Chain, Arms',
    stimulus: 'Classic 4-Round Repeater',
    vibe: 'Evening unwind when you want 4 predictable, satisfying rounds',
    swapNote: 'Optional Swap: Sub Renegade Rows with regular Plank Taps + Bent-Over Rows.',
    banner: '4 Rounds For Time:',
    moves: [
      '15 Sumo Deadlift High Pulls',
      '15 Floor Presses or Push-ups',
      '15 Weighted Glute Bridges',
      '15 Russian Twists (L&R)'
    ]
  }
];

var EXTRA_NAMES = [
  'Boulevardier', 'Daiquiri', 'Cosmopolitan', 'Sidecar', 'Mai Tai', 'Pina Colada',
  'Gimlet', 'Tom Collins', 'Sazerac', 'Mint Julep', 'Vesper', 'Aviation',
  'Clover Club', 'Paper Plane', 'Last Word', 'Penicillin', 'French Martini', 'Dark ’n’ Stormy',
  'Caipirinha', 'Pisco Sour', 'Amaretto Sour', 'Black Russian', 'White Russian', 'Bramble',
  'Jungle Bird', 'Zombie', 'Painkiller', 'Hurricane', 'Singapore Sling', 'Tequila Sunrise',
  'Sex on the Beach', 'Blue Lagoon', 'Long Island Iced Tea', 'Bloody Mary', 'Mimosa', 'Bellini',
  'Kir Royale', 'Americano', 'Hugo Spritz', 'Campari Spritz', 'Garibaldi', 'Bee’s Knees',
  'Gold Rush', 'Brown Derby', 'Hanky Panky', 'Bijou', 'Martinez', 'Rob Roy',
  'Rusty Nail', 'Godfather', 'Brandy Alexander', 'Grasshopper', 'Pink Lady', 'White Lady',
  'Corpse Reviver No. 2', 'Southside', 'Eastside', 'Gin Fizz', 'Ramos Gin Fizz', 'John Collins',
  'Lynchburg Lemonade', 'Cuba Libre', 'El Diablo', 'Mexican Firing Squad', 'Tommy’s Margarita', 'Mezcal Negroni',
  'Oaxaca Old Fashioned', 'Paloma Spritz', 'Ranch Water', 'Matador', 'Toreador', 'Siesta',
  'Naked and Famous', 'Division Bell', 'Jungle Spritz', 'Passionfruit Martini', 'Espresso Tonic', 'Irish Coffee',
  'Carajillo', 'Affogato Martini', 'Crodino Spritz', 'Shirley Temple', 'Roy Rogers', 'Arnold Palmer',
  'Virgin Mojito', 'Hibiscus Cooler', 'Yuzu Highball', 'Ginger Mule', 'Cucumber Collins', 'Matcha Fizz',
  'Pineapple Tepache', 'Watermelon Spritz', 'Blood Orange Sour', 'Spiced Pear Fizz', 'Fig Old Fashioned', 'Smoked Maple Sour',
  'Coconut Daiquiri', 'Mango Chili Margarita', 'Lychee Martini', 'Plum Wine Spritz', 'Sake Highball', 'Umeshu Rocks',
  'Elderflower Spritz', 'Lavender Collins', 'Rosemary Gimlet', 'Basil Smash', 'Thyme Sidecar', 'Sage Sour'
];

var GLASS_TYPES = ['rocks', 'negroni', 'coupe', 'martini', 'highball', 'flute', 'spritz'];
var MODES_ORDER = ['FOR TIME', 'AMRAP', 'EMOM', 'TABATA'];
var ENERGIES_ORDER = ['Energetic', 'Active', 'Neutral', 'Lazy'];

var HOUSE_TEMPLATES = {
  'FOR TIME': [
    {
      subtitle: '30-Rep House Chipper • 180 Total Reps',
      muscles: 'Full Body, Quads, Upper Back, Core',
      stimulus: '3-Plane Conditioning',
      vibe: 'Balanced full-body burn in ~25–30 minutes',
      swapNote: 'Optional Swap: Partition the 30 reps per station into manageable sets.',
      banner: '30 Reps Each For Time:',
      moves: ['30 Goblet Squats', '30 Bent-Over DB Rows', '30 Hip Thrusts', '30 Push-ups', '30 Lateral Raises', '30 Russian Twists (L&R)']
    },
    {
      subtitle: '21-15-9 Lounge Ladder • 180 Total Reps',
      muscles: 'Posterior Chain, Shoulders, Core',
      stimulus: 'Descending Speed Chipper',
      vibe: 'Crisp descending rep scheme that builds momentum each round',
      swapNote: 'Optional Swap: Sub DB Snatches with KB Swings or Single-Arm Clean & Press.',
      banner: '21-15-9 Reps For Time:',
      moves: ['21-15-9 Alternating DB Snatches', '21-15-9 Reverse Lunges', '21-15-9 Floor Presses', '21-15-9 Leg Drop + Hip Raises']
    },
    {
      subtitle: '5 Rounds Classic Pour • 250 Total Reps',
      muscles: 'Glutes, Hamstrings, Chest, Abs',
      stimulus: 'Steady Muscular Endurance',
      vibe: 'Rhythmic 5-round flow with predictable pacing',
      swapNote: 'Optional Swap: Keep dumbbells moderate so all 10–15 reps stay unbroken.',
      banner: '5 Rounds For Time:',
      moves: ['15 Romanian Deadlifts', '12 Goblet Squats', '10 Push-ups', '13 Sit-ups']
    }
  ],
  'AMRAP': [
    {
      subtitle: 'House 48-Rep Loop • Continuous Flow',
      muscles: 'Legs, Push/Pull, Core',
      stimulus: 'Aerobic Power & Density',
      vibe: 'Steady loop where you set the tempo and log rounds',
      swapNote: 'Optional Swap: Sub Jump Squats with brisk Air Squats for low impact.',
      banner: 'AMRAP — As Many Rounds As Possible:',
      formatOptions: [{ label: '15 Min', mins: 15 }, { label: '20 Min', mins: 20 }, { label: '25 Min', mins: 25 }, { label: '30 Min', mins: 30 }],
      moves: ['12 Goblet Squats', '12 Gorilla Rows (L&R)', '12 Shoulder Presses', '12 Bicycle Crunches']
    },
    {
      subtitle: 'Core & Glute Burner • 50 Reps / Round',
      muscles: 'Glutes, Hips, Obliques, Upper Back',
      stimulus: 'Posterior & Core Endurance',
      vibe: 'Sculpting lower-body and core flow without high-impact jumping',
      swapNote: 'Optional Swap: Add a mini-band above knees on Glute Bridges for extra burn.',
      banner: 'AMRAP — As Many Rounds As Possible:',
      formatOptions: [{ label: '16 Min', mins: 16 }, { label: '20 Min', mins: 20 }, { label: '24 Min', mins: 24 }, { label: '30 Min', mins: 30 }],
      moves: ['15 Glute Bridges', '12 Weighted Standing Hip Abductions (L&R)', '10 DB Pull-overs', '13 Dead Bugs']
    }
  ],
  'EMOM': [
    {
      subtitle: 'Every Minute Density • 16 Reps / Min',
      muscles: 'Quads, Chest, Back, Core',
      stimulus: 'Paced Threshold Intervals',
      vibe: 'Built-in rest every minute keeps form crisp from start to finish',
      swapNote: 'Optional Swap: Trim 2 reps per station if you need 20+ seconds of rest.',
      banner: 'Every Minute On The Minute (EMOM):',
      formatOptions: [{ label: '14 Min', mins: 14 }, { label: '18 Min', mins: 18 }, { label: '22 Min', mins: 22 }, { label: '26 Min', mins: 26 }],
      moves: ['10 Goblet Squats + 6 Push-ups (Odd Min)', '10 DB Rows + 8 Russian Twists (Even Min)']
    },
    {
      subtitle: '4-Station Rotating Bar • 1 Station / Min',
      muscles: 'Full Body, Shoulders, Hips, Core',
      stimulus: 'Balanced Interval Rotation',
      vibe: 'Variety every 60 seconds so no single muscle group locks up',
      swapNote: 'Optional Swap: Scale plank hold to 25–30 seconds as needed.',
      banner: 'EMOM — Rotate 1 Station Per Minute:',
      formatOptions: [{ label: '16 Min', mins: 16 }, { label: '20 Min', mins: 20 }, { label: '24 Min', mins: 24 }, { label: '28 Min', mins: 28 }],
      moves: ['Min 1: 14 KB or DB Swings', 'Min 2: 12 Alternating Reverse Lunges', 'Min 3: 10 DB Thrusters', 'Min 4: 35s Plank Shoulder Taps']
    }
  ],
  'TABATA': [
    {
      subtitle: '30s Work / 15s Rest • High-Tempo Intervals',
      muscles: 'Full Body, Cardio Engine, Core',
      stimulus: 'Anaerobic & Cardiovascular Burst',
      vibe: 'Fast-moving 30s/15s intervals synced to your disco playlist',
      swapNote: 'Optional Swap: Choose low-impact stepping variations on any station.',
      banner: 'Tabata (30s Work / 15s Rest — Rotate Stations):',
      formatOptions: [
        { label: '8 Brackets', mins: 6, brackets: 8 },
        { label: '12 Brackets', mins: 9, brackets: 12 },
        { label: '16 Brackets', mins: 12, brackets: 16 },
        { label: '20 Brackets', mins: 15, brackets: 20 }
      ],
      moves: ['Station 1: Fast Goblet Squats', 'Station 2: Mountain Climbers', 'Station 3: Alternating DB Clean & Press', 'Station 4: Flutter Kicks or V-Ups']
    }
  ]
};

var WORKOUTS = CORE_WORKOUTS.slice();
for (var i = 0; i < EXTRA_NAMES.length && WORKOUTS.length < 120; i++) {
  var rawName = EXTRA_NAMES[i];
  var titleName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  var mode = MODES_ORDER[i % MODES_ORDER.length];
  var energy = ENERGIES_ORDER[(i + Math.floor(i / 4)) % ENERGIES_ORDER.length];
  if (mode === 'TABATA' && energy === 'Lazy') energy = 'Active';
  var tplList = HOUSE_TEMPLATES[mode];
  var tpl = tplList[i % tplList.length];
  var numStr = String(WORKOUTS.length + 1).padStart(2, '0');
  var minTime = mode === 'TABATA' ? 9 : (mode === 'EMOM' ? 16 : (mode === 'AMRAP' ? 20 : 25));
  WORKOUTS.push({
    id: 'pour-' + numStr,
    num: numStr,
    name: titleName,
    mode: mode,
    energy: energy,
    minTime: minTime,
    defaultTargetMins: tpl.formatOptions ? tpl.formatOptions[1].mins : minTime,
    subtitle: tpl.subtitle,
    glass: GLASS_TYPES[i % GLASS_TYPES.length],
    muscles: tpl.muscles,
    stimulus: tpl.stimulus,
    vibe: tpl.vibe,
    swapNote: tpl.swapNote,
    banner: tpl.banner,
    formatOptions: tpl.formatOptions ? tpl.formatOptions.slice() : null,
    moves: tpl.moves.slice()
  });
}

// Offline fallback tags (mirrors data/recipes.json "tags"). b = beginner-friendly, z = zero-equipment.
var BUNDLED_RECIPE_TAGS = {"spicy-margarita":"z","moscow-mule":"z","chamomile-highball":"b","mojito":"b","paloma":"bz","pour-14":"b","pour-15":"b","pour-18":"b","pour-19":"b","pour-21":"bz","pour-22":"b","pour-23":"b","pour-26":"b","pour-27":"b","pour-30":"b","pour-31":"b","pour-33":"bz","pour-34":"b","pour-35":"b","pour-38":"b","pour-39":"b","pour-42":"b","pour-43":"b","pour-45":"bz","pour-46":"b","pour-47":"b","pour-50":"b","pour-51":"b","pour-54":"b","pour-55":"b","pour-57":"bz","pour-58":"b","pour-59":"b","pour-62":"b","pour-63":"b","pour-66":"b","pour-67":"b","pour-69":"bz","pour-70":"b","pour-71":"b","pour-74":"b","pour-75":"b","pour-78":"b","pour-79":"b","pour-81":"bz","pour-82":"b","pour-83":"b","pour-86":"b","pour-87":"b","pour-90":"b","pour-91":"b","pour-93":"bz","pour-94":"b","pour-95":"b","pour-98":"b","pour-99":"b","pour-102":"b","pour-103":"b","pour-105":"bz","pour-106":"b","pour-107":"b","pour-110":"b","pour-111":"b","pour-114":"b","pour-115":"b","pour-117":"bz","pour-118":"b","pour-119":"b"};
for (var bt = 0; bt < WORKOUTS.length; bt++) {
  var bundledTagCode = BUNDLED_RECIPE_TAGS[WORKOUTS[bt].id] || '';
  var tagArr = [];
  if (bundledTagCode.indexOf('b') !== -1) tagArr.push('beginner-friendly');
  if (bundledTagCode.indexOf('z') !== -1) tagArr.push('zero-equipment');
  WORKOUTS[bt].tags = tagArr;
}

// ---- Target Area (derived from focusBucket + muscles; works for recipes.json and bundled fallback) ----
var TARGET_AREA_IDS = ['full', 'lower', 'upper', 'core', 'cardio'];

var TH_MOVE_REPLACEMENTS = [
  ['Weighted Standing Hip Abductions', 'กางขาด้านข้างยืนถ่วงน้ำหนัก (Weighted Standing Hip Abductions)'],
  ['Leg Drop + Hip Raises', 'ลดขาลงและยกสะโพก (Leg Drop + Hip Raises)'],
  ['Sumo Deadlift High Pulls', 'ซูโม่เดดลิฟต์ดึงสูง (Sumo Deadlift High Pulls)'],
  ['RDL-to-Drop-Squats', 'โรมาเนียนเดดลิฟต์ต่อดรอปสควอท (RDL-to-Drop-Squats)'],
  ['Bulgarian Split Squats', 'บัลแกเรียนสปลิทสควอท (Bulgarian Split Squats)'],
  ['Alternating DB Clean & Press', 'สลับข้างดัมเบลคลีนแอนด์เพรส (Alternating DB Clean & Press)'],
  ['Alternating DB Snatches', 'สลับข้างดัมเบลสแนตช์ (Alternating DB Snatches)'],
  ['Alternating Reverse Lunges', 'ก้าวถอยหลังย่อเข่าสลับข้าง (Alternating Reverse Lunges)'],
  ['Plank Shoulder Taps', 'แพลงก์แตะไหล่สลับข้าง (Plank Shoulder Taps)'],
  ['Single-Arm DB Rows', 'ดึงดัมเบลแขนเดียว (Single-Arm DB Rows)'],
  ['Bent-Over DB Rows', 'ก้มตัวดึงดัมเบล (Bent-Over DB Rows)'],
  ['DB Squat-to-Press', 'ดัมเบลสควอทต่อดันเหนือศีรษะ (DB Squat-to-Press)'],
  ['Elevated Crunches', 'ซิทอัพยกขาพาด (Elevated Crunches)'],
  ['Mountain Climbers', 'ปีนเขาบนพื้น (Mountain Climbers)'],
  ['Bicycle Crunches', 'ปั่นจักรยานอากาศ (Bicycle Crunches)'],
  ['Russian Twists', 'บิดลำตัวรัสเซียนทวิสต์ (Russian Twists)'],
  ['Lateral Raises', 'ยกดัมเบลด้านข้าง (Lateral Raises)'],
  ['Goblet Squats', 'กอบเล็ตสควอท (Goblet Squats)'],
  ['Jumping Squats', 'สควอทกระโดด (Jumping Squats)'],
  ['Jump Squats', 'สควอทกระโดด (Jump Squats)'],
  ['Fast Air Squats', 'แอร์สควอทจังหวะเร็ว (Fast Air Squats)'],
  ['Reverse Lunges', 'ก้าวถอยหลังย่อเข่า (Reverse Lunges)'],
  ['Gorilla Rows', 'กอริลลาโรว์ (Gorilla Rows)'],
  ['Hip Thrusts', 'ฮิปทรัสต์ดันสะโพก (Hip Thrusts)'],
  ['Glute Bridges', 'กลูทบริดจ์ยกสะโพก (Glute Bridges)'],
  ['DB Pull-overs', 'ดัมเบลพูลโอเวอร์ (DB Pull-overs)'],
  ['DB Thrusters', 'ดัมเบลทรัสเตอร์ (DB Thrusters)'],
  ['Romanian Deadlifts', 'โรมาเนียนเดดลิฟต์ (Romanian Deadlifts)'],
  ['Good Mornings', 'กู๊ดมอร์นิ่งพับสะโพก (Good Mornings)'],
  ['Overhead Presses', 'ดันดัมเบลเหนือศีรษะ (Overhead Presses)'],
  ['Shoulder Presses', 'ดันไหล่เหนือศีรษะ (Shoulder Presses)'],
  ['Floor Presses', 'นอนราบดันดัมเบล (Floor Presses)'],
  ['KB or DB Swings', 'สวิงเคตเทิลเบลหรือดัมเบล (KB or DB Swings)'],
  ['KB Swings', 'เคตเทิลเบลสวิง (KB Swings)'],
  ['Forearm Plank', 'แพลงก์วางศอก (Forearm Plank)'],
  ['Dead Bugs', 'เดดบั๊กบริหารแกนกลาง (Dead Bugs)'],
  ['Flutter Kicks', 'ตีขาสลับกลางอากาศ (Flutter Kicks)'],
  ['High Knees', 'วิ่งยกเข่าสูง (High Knees)'],
  ['Marching Punches', 'ย่ำเท้าชกสลับ (Marching Punches)'],
  ['Y-T-W Raises', 'ยกแขนตัว Y-T-W (Y-T-W Raises)'],
  ['Band Pull-Aparts', 'ดึงยางยืดกางออก (Band Pull-Aparts)'],
  ['Push-ups', 'วิดพื้น (Push-ups)'],
  ['Sit-ups', 'ซิทอัพ (Sit-ups)'],
  ['Leg Drops', 'ลดขาบริหารหน้าท้อง (Leg Drops)'],
  ['Burpees', 'เบอร์พี (Burpees)'],
  ['V-Ups', 'วีอัพพับตัว (V-Ups)']
];

var TH_WORKOUT_STRINGS = {
  'Classic December Rush • 315 Total Reps': 'คลาสสิกจัดเต็ม • รวม 315 ครั้ง',
  'Full-Body Push/Pull • 315 Total Reps': 'เวททั่วร่าง ผลักและดึง • รวม 315 ครั้ง',
  'Descending Ladder • 54 Reps / Round': 'ไต่ระดับลดจำนวนครั้ง • 54 ครั้ง / รอบ',
  'Ascending 1-2-3-4 • 10 Reps / Min': 'ไต่ระดับ 1-2-3-4 • 10 ครั้ง / นาที',
  'Modular Condo Flow • 48 Reps / Round': 'โฟลว์เล่นในคอนโดปรับท่าได้ • 48 ครั้ง / รอบ',
  'Zero-Impact Restorative • 4-Min Rotation': 'ฟื้นฟูร่างกายไร้แรงกระแทก • วนรอบละ 4 นาที',
  '30s Work / 15s Rest • Sparkling Intervals': 'ลุย 30 วิ / พัก 15 วิ • อินเทอร์วัลซาบซ่า',
  '21-15-9 Sunny Chipper • 180 Total Reps': 'เก็บครบ 21-15-9 สุดสดใส • รวม 180 ครั้ง',
  'Odd / Even Alternating • 18–20 Reps / Min': 'สลับนาทีคี่และนาทีคู่ • 18–20 ครั้ง / นาที',
  '30s Work / 15s Rest • Mint-Fresh Core & Legs': 'ลุย 30 วิ / พัก 15 วิ • ปั้นขาและแกนกลางสดชื่น',
  'Easy-Going Flow • 44 Reps / Round': 'โฟลว์สบายๆ ไม่เร่งรีบ • 44 ครั้ง / รอบ',
  '4 Rounds After-Hours • 240 Total Reps': 'จัดเต็ม 4 รอบรอบดึก • รวม 240 ครั้ง',
  '30-Rep House Chipper • 180 Total Reps': 'เก็บท่าละ 30 ครั้ง • รวม 180 ครั้ง',
  '21-15-9 Lounge Ladder • 180 Total Reps': 'บันได 21-15-9 ประจำเลานจ์ • รวม 180 ครั้ง',
  '5 Rounds Classic Pour • 250 Total Reps': 'คลาสสิก 5 รอบ • รวม 250 ครั้ง',
  'House 48-Rep Loop • Continuous Flow': 'วนลูป 48 ครั้งต่อเนื่อง',
  'Core & Glute Burner • 50 Reps / Round': 'เบิร์นก้นและแกนกลาง • 50 ครั้ง / รอบ',
  'Every Minute Density • 16 Reps / Min': 'คุมจังหวะทุกต้นนาที • 16 ครั้ง / นาที',
  '4-Station Rotating Bar • 1 Station / Min': 'วน 4 สถานี • สถานีละ 1 นาที',
  '30s Work / 15s Rest • High-Tempo Intervals': 'ลุย 30 วิ / พัก 15 วิ • อินเทอร์วัลจังหวะเร็ว',
  'For time (partition reps as you like):': 'จับเวลาทำให้จบ (แบ่งเซตพักได้ตามต้องการ):',
  'AMRAP — As Many Rounds As Possible:': 'AMRAP — ทำวนให้ได้มากรอบที่สุด:',
  'Every Minute On The Minute (EMOM):': 'EMOM — เริ่มทำทุกต้นนาที:',
  'AMRAP — Modular Rounds:': 'AMRAP — วนรอบปรับเปลี่ยนท่าได้:',
  'EMOM — Rotate 1 Station Per Minute:': 'EMOM — วนเปลี่ยนสถานีละ 1 นาที:',
  'Tabata (30s Work / 15s Rest — Rotate Stations):': 'Tabata (ลุย 30 วิ / พัก 15 วิ — วนตามสถานี):',
  '21-15-9 Reps For Time:': 'ทำจำนวน 21-15-9 ครั้ง จับเวลา:',
  'EMOM — Alternate Odd & Even Minutes:': 'EMOM — สลับท่านาทีคี่และนาทีคู่:',
  'AMRAP — Smooth & Steady Pace:': 'AMRAP — จังหวะนุ่มนวลสม่ำเสมอ:',
  '4 Rounds For Time:': 'ทำ 4 รอบ จับเวลา:',
  '30 Reps Each For Time:': 'ทำท่าละ 30 ครั้ง จับเวลา:',
  '5 Rounds For Time:': 'ทำ 5 รอบ จับเวลา:',
  'Optional Swap: Sub Standing Hip Abductions with Lateral Band Walks or Side Plank Hip Lifts.': 'ทางเลือกปรับท่า: เปลี่ยนท่ายืนกางขาเป็นเดินยางยืดด้านข้าง หรือ Side Plank ยกสะโพกได้',
  'Optional Swap: Sub Pull-overs with Bent-Over DB Rows or Resistance Band Pulldowns.': 'ทางเลือกปรับท่า: เปลี่ยน Pull-overs เป็นก้มตัวดึงดัมเบล หรือดึงยางยืดลงได้',
  'Optional Swap: Choose either the low-impact or explosive option on each line mid-round.': 'ทางเลือกปรับท่า: เลือกท่าแบบไม่มีแรงกระแทกหรือแบบระเบิดพลังในแต่ละบรรทัดได้ระหว่างรอบ',
  'Optional Mid-Session Swap: After halfway, sub Burpees with DB Rows and Squat-to-Press with RDL-to-Drop-Squats.': 'ปรับท่ากลางเซสชัน: หลังผ่านครึ่งทาง เปลี่ยนเบอร์พีเป็นดึงดัมเบล และเปลี่ยน Squat-to-Press เป็น RDL-to-Drop-Squats ได้',
  'Optional Swap: Switch between unilateral lunges and hinge patterns on any round.': 'ทางเลือกปรับท่า: สลับระหว่างท่าก้าวขาข้างเดียวและท่าพับสะโพกได้ในทุกรอบ',
  'Optional Swap: Keep weights light or bodyweight-only and focus on slow 3-second lowering.': 'ทางเลือกปรับท่า: ใช้น้ำหนักเบาหรือน้ำหนักตัวล้วน และเน้นจังหวะลดตัวลงช้าๆ 3 วินาที',
  'Optional Swap: Step back instead of jumping on squat thrusts to protect knees.': 'ทางเลือกปรับท่า: ก้าวเท้าไปด้านหลังแทนการกระโดดเพื่อถนอมหัวเข่า',
  'Optional Swap: Sub Thrusters with Front Squats + Strict Press if shoulders fatigue.': 'ทางเลือกปรับท่า: เปลี่ยน Thrusters เป็น Front Squats + ดันไหล่แยกจังหวะได้หากล้าหัวไหล่',
  'Optional Swap: Sub KB Swings with Heavy DB Romanian Deadlifts.': 'ทางเลือกปรับท่า: เปลี่ยน KB Swings เป็นโรมาเนียนเดดลิฟต์ด้วยดัมเบลได้',
  'Optional Swap: Hold a single dumbbell at chest height during lunges for extra load.': 'ทางเลือกปรับท่า: ถือดัมเบล 1 ลูกไว้ระดับอกระหว่างก้าวย่อเข่าเพื่อเพิ่มความท้าทาย',
  'Optional Swap: Move smoothly without rushing—treat every round like active stretching.': 'ทางเลือกปรับท่า: เคลื่อนไหวอย่างนุ่มนวลไม่ต้องรีบ คิดเสียว่าทุกรอบคือการยืดเหยียดแบบแอคทีฟ',
  'Optional Swap: Sub Renegade Rows with regular Plank Taps + Bent-Over Rows.': 'ทางเลือกปรับท่า: เปลี่ยน Renegade Rows เป็นแพลงก์แตะไหล่คู่กับก้มตัวดึงดัมเบลได้',
  'Optional Swap: Partition the 30 reps per station into manageable sets.': 'ทางเลือกปรับท่า: แบ่งจำนวน 30 ครั้งต่อสถานีออกเป็นเซตย่อยที่ทำไหวได้',
  'Optional Swap: Sub DB Snatches with KB Swings or Single-Arm Clean & Press.': 'ทางเลือกปรับท่า: เปลี่ยน DB Snatches เป็นสวิงหรือคลีนแอนด์เพรสทีละข้างได้',
  'Optional Swap: Keep dumbbells moderate so all 10–15 reps stay unbroken.': 'ทางเลือกปรับท่า: เลือกน้ำหนักดัมเบลปานกลางเพื่อให้ทำครบ 10–15 ครั้งได้ต่อเนื่อง',
  'Optional Swap: Sub Jump Squats with brisk Air Squats for low impact.': 'ทางเลือกปรับท่า: เปลี่ยนสควอทกระโดดเป็นแอร์สควอทจังหวะเร็วเพื่อลดแรงกระแทก',
  'Optional Swap: Add a mini-band above knees on Glute Bridges for extra burn.': 'ทางเลือกปรับท่า: สวมยางยืดเหนือเข่าระหว่างทำ Glute Bridges เพื่อเพิ่มความตึงกล้ามเนื้อ',
  'Optional Swap: Trim 2 reps per station if you need 20+ seconds of rest.': 'ทางเลือกปรับท่า: ลดจำนวนลงสถานีละ 2 ครั้งหากต้องการเวลาพักอย่างน้อย 20 วินาที',
  'Optional Swap: Scale plank hold to 25–30 seconds as needed.': 'ทางเลือกปรับท่า: ปรับเวลาค้างท่าแพลงก์เป็น 25–30 วินาทีได้ตามความเหมาะสม',
  'Optional Swap: Choose low-impact stepping variations on any station.': 'ทางเลือกปรับท่า: เลือกท่าก้าวเท้าแบบไม่มีแรงกระแทกได้ในทุกสถานี'
};

var BARTENDER_QUESTIONS = [
  {
    en: { title: 'How is your battery level right now?', sub: 'Be honest—the bartender adjusts the proof to your energy.' },
    th: { title: 'ตอนนี้พลังงานในตัวคุณเหลือประมาณไหน?', sub: 'ตอบตามจริงได้เลย บาร์เทนเดอร์จะปรับความเข้มข้นให้พอดีกับคุณ' },
    choices: [
      { en: 'Electric & ready to sweat', th: 'เต็มร้อย พร้อมเบิร์นแบบจัดเต็ม', weights: { Energetic: 5, Active: 2 } },
      { en: 'Solid & steady—let’s move', th: 'กำลังดี พร้อมขยับเรียกเหงื่อ', weights: { Active: 5, Neutral: 2 } },
      { en: 'Balanced—not too wild, not too sleepy', th: 'กลางๆ ไม่หนักไปและไม่เบาไป', weights: { Neutral: 5, Active: 1 } },
      { en: 'Low battery—keep it gentle & zero-jump', th: 'แบตเหลือน้อย ขอแบบนุ่มนวลไม่กระโดด', weights: { Lazy: 6 } }
    ]
  },
  {
    en: { title: 'How much time do you have on the bar clock?', sub: 'We’ll match a session that fits cleanly into your window.' },
    th: { title: 'วันนี้คุณมีเวลาอยู่หน้าบาร์นานแค่ไหน?', sub: 'เราจะเลือกเมนูที่จบพอดีกับเวลาที่คุณมี' },
    choices: [
      { en: 'Quick 10–15 minute shot', th: 'สั้นๆ กระชับ 10–15 นาที', weights: { TABATA: 5, EMOM: 3 } },
      { en: 'Sweet-spot 18–25 minute pour', th: 'กำลังดี 18–25 นาที', weights: { AMRAP: 4, EMOM: 4 } },
      { en: 'Full 30–40 minute lounge session', th: 'จัดเต็ม 30–40 นาที', weights: { 'FOR TIME': 5, AMRAP: 2 } },
      { en: 'No rush—I want smooth, unhurried flow', th: 'ไม่รีบ อยากไหลลื่นแบบไม่กดดันเวลา', weights: { Lazy: 4, Neutral: 3 } }
    ]
  },
  {
    en: { title: 'Which rhythm sounds most fun today?', sub: 'Pick the structure that keeps your head in the groove.' },
    th: { title: 'จังหวะการฝึกแบบไหนที่ดูสนุกที่สุดสำหรับวันนี้?', sub: 'เลือกรูปแบบที่ทำให้คุณเพลินไปกับจังหวะเพลง' },
    choices: [
      { en: 'Chip away at a rep list at my own pace', th: 'ไล่เก็บจำนวนครั้งตามจังหวะของตัวเอง (For Time)', weights: { 'FOR TIME': 6 } },
      { en: 'Loop rounds & chase a score', th: 'วนรอบเก็บแต้มแข่งกับตัวเอง (AMRAP)', weights: { 'AMRAP': 6 } },
      { en: 'Beat the minute beep with built-in rest', th: 'ทำทุกต้นนาทีแล้วพักในเวลาที่เหลือ (EMOM)', weights: { 'EMOM': 6 } },
      { en: 'Fast 30s bursts with quick 15s breathers', th: 'ลุยสั้นๆ 30 วิ พัก 15 วิ สลับสถานี (Tabata)', weights: { TABATA: 6 } }
    ]
  },
  {
    en: { title: 'What do your joints & knees want tonight?', sub: 'Every pour can be tailored for impact comfort.' },
    th: { title: 'ข้อต่อและหัวเข่าของคุณต้องการการดูแลแบบไหน?', sub: 'เราปรับแรงกระแทกให้เหมาะกับสภาพร่างกายวันนี้' },
    choices: [
      { en: 'Bring on the jumps & explosive moves!', th: 'พร้อมกระโดดและท่าระเบิดพลังเต็มที่!', weights: { Energetic: 4, TABATA: 2 } },
      { en: 'Mostly strength with a little cardio kick', th: 'เน้นเวทผสมคาร์ดิโอเบาๆ', weights: { Active: 4, 'FOR TIME': 2 } },
      { en: 'Strictly floor-friendly & zero jumping', th: 'ขอแบบติดพื้น ไม่กระโดดเลย', weights: { Lazy: 4, Neutral: 3 } },
      { en: 'Core & glute focus with light dumbbells', th: 'เน้นปั้นก้นและแกนกลางลำตัว', weights: { Neutral: 3, Active: 2 } }
    ]
  },
  {
    en: { title: 'Which area do you want to focus on today?', sub: 'We’ll match a pour that hits your target—or keeps it balanced.' },
    th: { title: 'วันนี้คุณอยากโฟกัสกล้ามเนื้อส่วนไหนเป็นพิเศษ?', sub: 'เราจะเลือกโปรแกรมที่โดนจุดเป้าหมายของคุณที่สุด' },
    choices: [
      { en: 'Full Body — hit everything evenly', th: 'ทั่วร่างกาย — เก็บครบทุกส่วน', weights: {}, area: 'full' },
      { en: 'Lower Body & Glutes — legs & booty burn', th: 'ช่วงล่างและก้น — ปั้นขาและสะโพก', weights: {}, area: 'lower' },
      { en: 'Upper Body — back, chest, shoulders & arms', th: 'ช่วงบน — หลัง อก ไหล่ และแขน', weights: {}, area: 'upper' },
      { en: 'Core & Mobility — abs, posture & joint flow', th: 'แกนกลางและยืดเหยียด — หน้าท้องและคลายข้อต่อ', weights: {}, area: 'core' },
      { en: 'Cardio & Conditioning — heart-rate & sweat', th: 'คาร์ดิโอ — เร่งหัวใจและเรียกเหงื่อ', weights: {}, area: 'cardio' }
    ]
  },
  {
    en: { title: 'How beginner-friendly should tonight’s pour be?', sub: 'Strict means every move is easy to learn and easy to scale.' },
    th: { title: 'อยากได้เมนูที่เป็นมิตรกับมือใหม่แค่ไหน?', sub: 'แบบเคร่งครัด = ทุกท่าเรียนรู้ง่ายและปรับระดับได้' },
    choices: [
      { en: 'Strictly beginner-friendly & easy to scale', th: 'เน้นมือใหม่ล้วนๆ ทุกท่าปรับง่าย', weights: {}, tagPref: { tag: 'beginner-friendly', level: 'strict' } },
      { en: 'Mostly easy—a little challenge is fine', th: 'ส่วนใหญ่ง่าย มีท้าทายบ้างก็ได้', weights: {}, tagPref: { tag: 'beginner-friendly', level: 'boost' } },
      { en: 'Open to anything—bring the hard moves', th: 'ได้หมด จัดท่ายากมาเลย', weights: { Energetic: 1 } }
    ]
  },
  {
    en: { title: 'What gear is behind your bar today?', sub: 'A bench, couch, or chair never counts as equipment.' },
    th: { title: 'วันนี้มีอุปกรณ์อะไรอยู่หลังบาร์บ้าง?', sub: 'ม้านั่ง โซฟา หรือเก้าอี้ ไม่นับเป็นอุปกรณ์' },
    choices: [
      { en: 'Strictly bodyweight / bench only—no gear', th: 'น้ำหนักตัว / ม้านั่งเท่านั้น ไม่มีอุปกรณ์เลย', weights: {}, tagPref: { tag: 'zero-equipment', level: 'strict' } },
      { en: 'Light gear nearby, but bodyweight preferred', th: 'มีอุปกรณ์เบาๆ แต่อยากเน้นน้ำหนักตัว', weights: {}, tagPref: { tag: 'zero-equipment', level: 'boost' } },
      { en: 'DB, KB & bands are all fine', th: 'ดัมเบล เคตเทิลเบล ยางยืด ใช้ได้หมด', weights: {} }
    ]
  }
];

var PERSONA_QUESTIONS = [
  {
    en: { title: '1. How many times a week do you usually work out?', sub: 'From occasional stretchers to daily dance-floor athletes.' },
    th: { title: '1. ปกติคุณออกกำลังกายสัปดาห์ละกี่ครั้ง?', sub: 'ตั้งแต่สายชิลล์นานๆ ที ไปจนถึงสายฟิตทุกวัน' },
    choices: [
      { en: '5+ times a week — movement is my daily ritual', th: '5 ครั้งขึ้นไป — ออกกำลังกายเป็นกิจวัตรประจำวัน', p: { dynamo: 3, alchemist: 1 } },
      { en: '3–4 times a week — consistent & balanced', th: '3–4 ครั้งต่อสัปดาห์ — สม่ำเสมอและสมดุล', p: { connoisseur: 3, dynamo: 1 } },
      { en: '1–2 times a week — whenever the mood strikes', th: '1–2 ครั้งต่อสัปดาห์ — เล่นตามอารมณ์และความสะดวก', p: { cruiser: 3, spritz: 1 } },
      { en: 'A few times a month — gentle walks & light mobility', th: 'เดือนละไม่กี่ครั้ง — เน้นเดินเล่นและยืดเหยียดเบาๆ', p: { spritz: 3, cruiser: 1 } },
      { en: 'Just getting started today — fresh tab at the bar!', th: 'เพิ่งเริ่มต้นวันนี้เลย — เปิดบิลแก้วแรกที่บาร์!', p: { spritz: 2, alchemist: 2 } }
    ]
  },
  {
    en: { title: '2. How many days a week do you enjoy a drink?', sub: 'Be honest—the lounge never judges.' },
    th: { title: '2. คุณดื่มเครื่องดื่มแอลกอฮอล์สัปดาห์ละกี่วัน?', sub: 'ตอบตามสบาย เลานจ์ของเราไม่ตัดสินใครอยู่แล้ว' },
    choices: [
      { en: 'I don’t drink alcohol at all (Zero-proof club!)', th: 'ไม่ดื่มแอลกอฮอล์เลย (สาย Zero-Proof!)', p: { spritz: 4 } },
      { en: '1–2 nights a week — weekend toast only', th: '1–2 คืนต่อสัปดาห์ — ดื่มสังสรรค์เฉพาะสุดสัปดาห์', p: { connoisseur: 3, cruiser: 1 } },
      { en: '3–4 nights a week — dinner pairings & happy hours', th: '3–4 คืนต่อสัปดาห์ — จิบคู่กับมื้ออาหารหรือหลังเลิกงาน', p: { alchemist: 3, connoisseur: 1 } },
      { en: '5+ nights — always down for a social nightcap', th: '5 คืนขึ้นไป — พร้อมชนแก้วแทบทุกคืน', p: { dynamo: 3, alchemist: 2 } },
      { en: 'Only on special trips or big celebrations', th: 'ดื่มเฉพาะทริปพิเศษหรืองานฉลองใหญ่ๆ เท่านั้น', p: { cruiser: 3, spritz: 1 } }
    ]
  },
  {
    en: { title: '3. What is your go-to pour at the bar?', sub: 'Includes zero-proof botanical options.' },
    th: { title: '3. เครื่องดื่มแก้วโปรดเวลาไปบาร์ของคุณคืออะไร?', sub: 'มีตัวเลือกสำหรับสายไม่ดื่มแอลกอฮอล์ด้วยนะ' },
    choices: [
      { en: 'Classic spirit-forward (Old Fashioned, Negroni, Whiskey)', th: 'คลาสสิกเข้มข้น (Old Fashioned, Negroni, วิสกี้)', p: { connoisseur: 4 } },
      { en: 'Zesty & spicy cocktails (Margarita, Paloma, Espresso Martini)', th: 'ค็อกเทลรสจี๊ดจ๊าด (Margarita, Paloma, Espresso Martini)', p: { dynamo: 3, alchemist: 2 } },
      { en: 'Bubbly & refreshing (Spritz, Gin & Tonic, Natural Wine)', th: 'ซาบซ่าสดชื่น (Spritz, Gin & Tonic, ไวน์)', p: { cruiser: 3, connoisseur: 1 } },
      { en: 'Craft beer, cider, or easy highballs', th: 'คราฟต์เบียร์ ไซเดอร์ หรือไฮบอลดื่มง่ายๆ', p: { cruiser: 2, dynamo: 2 } },
      { en: 'I don’t drink — give me mocktails, matcha, or sparkling tonic!', th: 'ฉันไม่ดื่ม — ขอเป็นม็อกเทล มัทฉะ หรือสปาร์กลิงโทนิค!', p: { spritz: 4 } }
    ]
  },
  {
    en: { title: '4. How do you spend an ideal free afternoon?', sub: 'Pick your natural weekend habitat.' },
    th: { title: '4. บ่ายวันหยุดในอุดมคติของคุณเป็นแบบไหน?', sub: 'เลือกกิจกรรมที่ตรงกับไลฟ์สไตล์วันหยุดของคุณ' },
    choices: [
      { en: 'High-energy sports, dancing, or outdoor adventures', th: 'เล่นกีฬา เต้น หรือลุยกิจกรรมกลางแจ้งสนุกๆ', p: { dynamo: 4 } },
      { en: 'Café hopping, vinyl digging, or art exhibitions', th: 'ตะลอนคาเฟ่ หาแผ่นเสียง หรือเดินชมงานศิลปะ', p: { alchemist: 3, connoisseur: 1 } },
      { en: 'Cooking a great meal or hosting friends at home', th: 'ทำอาหารอร่อยๆ หรือชวนเพื่อนมาแฮงเอาต์ที่บ้าน', p: { connoisseur: 3, cruiser: 1 } },
      { en: 'Poolside lounging, spa, or reading with zero agenda', th: 'นอนชิลล์ริมสระ เข้าสปา หรืออ่านหนังสือแบบไม่มีแพลน', p: { spritz: 3, cruiser: 2 } },
      { en: 'Exploring hidden street food spots & night markets', th: 'ตระเวนหาของอร่อยสตรีทฟู้ดและตลาดกลางคืน', p: { alchemist: 2, dynamo: 2 } }
    ]
  },
  {
    en: { title: '5. What does your daily work routine look like?', sub: 'How you spend your 9-to-5 (or 9-to-9).' },
    th: { title: '5. กิจวัตรการทำงานในแต่ละวันของคุณเป็นอย่างไร?', sub: 'รูปแบบชีวิตช่วงเวลาทำงานของคุณ' },
    choices: [
      { en: 'Fast-paced & nonstop — always juggling meetings or projects', th: 'เร็วและลุยตลอดเวลา — ประชุมและโปรเจกต์แน่นๆ', p: { dynamo: 3, connoisseur: 1 } },
      { en: 'Creative & nocturnal — best ideas hit after sunset', th: 'สายครีเอทีฟนอนดึก — ไอเดียบรรเจิดหลังพระอาทิตย์ตก', p: { alchemist: 4 } },
      { en: 'Structured & disciplined — love checklists and routines', th: 'มีระบบระเบียบชัดเจน — ชอบวางแผนและทำตามเช็กลิสต์', p: { connoisseur: 4 } },
      { en: 'Desk-heavy WFH — need movement breaks to undo sitting', th: 'นั่งทำงานหน้าคอมเป็นหลัก — ต้องลุกมายืดเส้นยืดสาย', p: { spritz: 3, cruiser: 2 } },
      { en: 'Flexible & spontaneous — every day looks completely different', th: 'ยืดหยุ่นตามใจ — แต่ละวันไม่ซ้ำกันเลย', p: { cruiser: 3, alchemist: 1 } }
    ]
  },
  {
    en: { title: '6. What food craving hits you after a workout or night out?', sub: 'Your signature post-session plate.' },
    th: { title: '6. เมนูอาหารแบบไหนที่ทำให้คุณใจละลายหลังออกกำลังกายหรือปาร์ตี้?', sub: 'จานโปรดคู่ใจของคุณ' },
    choices: [
      { en: 'Bold, spicy & umami — Thai street food, tacos, or hot wings', th: 'รสจัดจ้านเผ็ดร้อน — สตรีทฟู้ดไทย ทาโก้ หรือปีกไก่แซ่บ', p: { dynamo: 3, alchemist: 2 } },
      { en: 'Artisanal & rich — steak, pasta, or aged cheese boards', th: 'พิถีพิถันเข้มข้น — สเต๊ก พาสต้า หรือชีสบอร์ด', p: { connoisseur: 4 } },
      { en: 'Fresh, clean & bright — poke bowls, grilled fish, or salads', th: 'สดชื่นคลีนๆ — โปเกโบวล์ ปลาย่าง หรือสลัด', p: { spritz: 4 } },
      { en: 'Comfort classics — juicy burgers, fries, or late-night ramen', th: 'คอมฟอร์ตฟู้ดจัดเต็ม — เบอร์เกอร์ เฟรนช์ฟรายส์ หรือราเมนรอบดึก', p: { cruiser: 3, dynamo: 1 } },
      { en: 'Sweet & aromatic — pastries, gelato, or specialty espresso', th: 'สายหวานและกลิ่นหอม — ขนมอบ เจลาโต้ หรือกาแฟพิเศษ', p: { alchemist: 3, spritz: 1 } }
    ]
  },
  {
    en: { title: '7. At a crowded party or lounge, where are we finding you?', sub: 'Social butterfly or selective observer?' },
    th: { title: '7. ถ้าอยู่ในปาร์ตี้หรือเลานจ์ที่คนคึกคัก เราจะเจอคุณอยู่ตรงไหน?', sub: 'สายเข้าสังคมตัวแม่ หรือสายเก็บตัวเลือกคุย?' },
    choices: [
      { en: 'Center of the dance floor hyping everyone up', th: 'กลางฟลอร์เต้นรำ คอยบิลด์บรรยากาศให้ทุกคนสนุก', p: { dynamo: 4 } },
      { en: 'Chatting at the bar counter with the bartender & new friends', th: 'นั่งคุยออกรสตรงเคาน์เตอร์บาร์กับบาร์เทนเดอร์และเพื่อนใหม่', p: { connoisseur: 2, cruiser: 2 } },
      { en: 'In a cozy corner booth with 2–3 close friends', th: 'มุมโซฟาอบอุ่นๆ คุยลึกซึ้งกับเพื่อนสนิท 2–3 คน', p: { spritz: 3, alchemist: 2 } },
      { en: 'Floating between groups — social for an hour, then home early', th: 'แวะทักทายทุกกลุ่ม สนุกสักพักแล้วกลับบ้านพักผ่อน', p: { cruiser: 3, spritz: 1 } },
      { en: 'Controlling the aux cord / DJ booth playlist', th: 'คุมเพลย์ลิสต์เพลงประจำงานอยู่ข้างบูธดีเจ', p: { alchemist: 4 } }
    ]
  },
  {
    en: { title: '8. Which soundtrack tempo makes you move instantly?', sub: 'Pick the groove that triggers your feet.' },
    th: { title: '8. จังหวะเพลงแบบไหนที่ทำให้คุณขยับตามได้ทันที?', sub: 'เลือกบีตที่ตรงกับจังหวะหัวใจของคุณ' },
    choices: [
      { en: '128+ BPM Hi-NRG Disco & Club House', th: '128+ BPM ดิสโก้จังหวะเร็วและคลับเฮาส์', p: { dynamo: 4 } },
      { en: '105–120 BPM Classic 70s Funk & Motown Brass', th: '105–120 BPM ฟังก์ยุค 70s และเครื่องเป่าสุดคึกคัก', p: { connoisseur: 3, dynamo: 1 } },
      { en: '100 BPM 80s Japanese City Pop & Synth Groove', th: '100 BPM ซิตี้ป๊อปยุค 80s และซินธ์กรูฟละมุนๆ', p: { alchemist: 4 } },
      { en: '95 BPM Warm Soul, Jazz-Funk & Bossa Nova', th: '95 BPM โซลอบอุ่น แจ๊สฟังก์ และบอสซาโนวา', p: { spritz: 3, cruiser: 2 } },
      { en: 'Sing-along 70s/80s Pop Anthems', th: 'เพลงป๊อปฮิตยุค 70s/80s ที่ร้องตามได้ทุกท่อน', p: { cruiser: 4 } }
    ]
  },
  {
    en: { title: '9. When does your inner spotlight shine brightest?', sub: 'Early bird espresso or midnight mirrorball?' },
    th: { title: '9. ช่วงเวลาไหนที่พลังในตัวคุณเปล่งประกายที่สุด?', sub: 'สายตื่นเช้าจิบเอสเพรสโซ หรือสายปาร์ตี้เที่ยงคืน?' },
    choices: [
      { en: 'Sunrise club — energized before 9 AM', th: 'สายตื่นเช้า — คึกคักตั้งแต่ก่อน 9 โมงเช้า', p: { spritz: 3, connoisseur: 2 } },
      { en: 'Midday momentum — strongest around lunch or afternoon', th: 'ช่วงกลางวันถึงบ่าย — พลังงานมาเต็มช่วงบ่าย', p: { dynamo: 2, cruiser: 2 } },
      { en: 'Golden hour — 5 PM to 8 PM happy-hour peak', th: 'ช่วงโกลเด้นอาวร์ — 5 โมงเย็นถึง 2 ทุ่มคือเวลาทอง', p: { connoisseur: 3, dynamo: 1 } },
      { en: 'After-hours owl — wide awake past midnight', th: 'นกฮูกกลางคืน — ตาสว่างสุดๆ หลังเที่ยงคืน', p: { alchemist: 4 } },
      { en: 'Whenever good music and good company show up', th: 'เวลาไหนก็ได้ ขอแค่มีเพลงดีๆ และเพื่อนรู้ใจ', p: { cruiser: 4 } }
    ]
  },
  {
    en: { title: '10. What is your ultimate post-workout recharge ritual?', sub: 'How you close out your tab.' },
    th: { title: '10. พิธีกรรมเติมพลังหลังออกกำลังกายของคุณคืออะไร?', sub: 'วิธีปิดท้ายเซสชันในแบบของคุณ' },
    choices: [
      { en: 'Cold shower, electrolytes, and straight to conquering the day', th: 'อาบน้ำเย็น เติมเกลือแร่ แล้วลุยภารกิจต่อทันที', p: { dynamo: 4 } },
      { en: 'Protein shake or iced espresso & logging my stats', th: 'ดื่มโปรตีนหรือเอสเพรสโซเย็น พร้อมจดบันทึกสถิติ', p: { connoisseur: 4 } },
      { en: 'Long stretch, herbal tea, and a cozy playlist', th: 'ยืดเหยียดยาวๆ จิบชาสมุนไพร เปิดเพลงคลอเบาๆ', p: { spritz: 4 } },
      { en: 'Posting a Story receipt & inviting friends to the next session', th: 'โพสต์ใบเสร็จลงสตอรี่แล้วชวนเพื่อนมาเล่นด้วยกัน', p: { cruiser: 3, dynamo: 1 } },
      { en: 'Dim lights, vinyl record spinning, and slow breathing', th: 'หรี่ไฟ เปิดแผ่นเสียงคลอ และหายใจพักผ่อนช้าๆ', p: { alchemist: 4 } }
    ]
  }
];

var PERSONA_PROFILES = {
  dynamo: {
    code: 'THE DISCO DYNAMO',
    thCode: 'สายแดนซ์พลังล้น',
    enTitle: 'The Disco Dynamo (THE DISCO DYNAMO)',
    thTitle: 'เดอะ ดิสโก้ ไดนาโม (THE DISCO DYNAMO)',
    enTagline: '“High-voltage stamina, center-floor energy, and spicy sweat sessions.”',
    thTagline: '“อึดถึกพลังล้น ครองฟลอร์ทุกจังหวะ และชอบความท้าทายแบบจัดเต็ม”',
    enTraits: ['128 BPM Pulse', 'Social Sparkplug', 'Spicy & Bold'],
    thTraits: ['บีตเร็ว 128 BPM', 'ตัวตึงประจำฟลอร์', 'เข้มข้นจัดจ้าน'],
    enAnalysis: 'You thrive on electric energy, high-tempo beats, and social momentum—turning every workout and night out into a full-scale celebration.',
    thAnalysis: 'คุณเติมพลังจากความคึกคัก บีตเพลงสนุกๆ และผู้คนรอบตัว เปลี่ยนทุกการออกกำลังกายและปาร์ตี้ให้กลายเป็นฟลอร์แห่งความสุข',
    matchedWorkoutId: 'spicy-margarita',
    glass: 'coupe'
  },
  connoisseur: {
    code: 'THE VELVET CONNOISSEUR',
    thCode: 'สายคลาสสิกมีระดับ',
    enTitle: 'The Velvet Connoisseur (THE VELVET CONNOISSEUR)',
    thTitle: 'เดอะ เวลเวต คอนนัวเซอร์ (THE VELVET CONNOISSEUR)',
    enTagline: '“Disciplined in training, refined in taste, and loyal to timeless classics.”',
    thTagline: '“มีวินัยในการฝึก มีรสนิยมในการดื่ม และหลงใหลในความคลาสสิกเหนือกาลเวลา”',
    enTraits: ['Steady Discipline', 'Warm Host', 'Classic Taste'],
    thTraits: ['มีวินัยสม่ำเสมอ', 'เจ้าบ้านแสนอบอุ่น', 'รสนิยมคลาสสิก'],
    enAnalysis: 'You value quality over chaos—balancing consistent training, top-shelf dining, and meaningful conversations with close company.',
    thAnalysis: 'คุณให้คุณค่ากับคุณภาพมากกว่าความวุ่นวาย จัดสมดุลระหว่างการฝึกที่สม่ำเสมอ มื้ออร่อยระดับพรีเมียม และบทสนทนาดีๆ กับคนรู้ใจ',
    matchedWorkoutId: 'old-fashioned',
    glass: 'coupe'
  },
  spritz: {
    code: 'THE ZEN SPRITZ MINIMALIST',
    thCode: 'สายคลีนละมุนรักสุขภาพ',
    enTitle: 'The Zen Spritz Minimalist (THE ZEN SPRITZ)',
    thTitle: 'เดอะ เซน สปริตซ์ (THE ZEN SPRITZ)',
    enTagline: '“Clean fuel, zero-proof clarity, and restorative joint-friendly flow.”',
    thTagline: '“รักสุขภาพแบบยั่งยืน สดใสไร้แอลกอฮอล์ และเน้นการเคลื่อนไหวที่ถนอมร่างกาย”',
    enTraits: ['Zero-Proof Glow', 'Low-Impact Flow', 'Mindful Recharge'],
    thTraits: ['สดใสสายคลีน', 'นุ่มนวลไร้แรงกระแทก', 'เติมพลังอย่างมีสติ'],
    enAnalysis: 'You protect your peace and longevity—choosing fresh nourishment, zero-proof clarity, and smooth movement that leaves you glowing.',
    thAnalysis: 'คุณใส่ใจความสมดุลทั้งกายและใจ เลือกอาหารสดใหม่ ความสดชื่นแบบไร้แอลกอฮอล์ และการเคลื่อนไหวที่นุ่มนวลแต่ได้ผลจริง',
    matchedWorkoutId: 'chamomile-highball',
    glass: 'highball'
  },
  alchemist: {
    code: 'THE MIDNIGHT ALCHEMIST',
    thCode: 'สายอาร์ตตัวจริงยามค่ำคืน',
    enTitle: 'The Midnight Alchemist (THE MIDNIGHT ALCHEMIST)',
    thTitle: 'เดอะ มิดไนท์ อัลเคมิสต์ (THE MIDNIGHT ALCHEMIST)',
    enTagline: '“Creative, nocturnal, and always mixing unexpected playlists with smart pacing.”',
    thTagline: '“ครีเอทีฟ นอนดึก มีโลกส่วนตัวที่มีเสน่ห์ และชอบมิกซ์จังหวะใหม่ๆ ไม่ซ้ำใคร”',
    enTraits: ['City Pop Soul', 'Creative Pacing', 'Selective Circle'],
    thTraits: ['วิญญาณซิตี้ป๊อป', 'จังหวะสร้างสรรค์', 'คุยลึกซึ้งกับคนรู้ใจ'],
    enAnalysis: 'Your best ideas spark after sunset—blending vinyl grooves, curated playlists, and smart, rhythmic workouts tailored to your own tempo.',
    thAnalysis: 'ไอเดียที่ดีที่สุดของคุณมักมาหลังพระอาทิตย์ตก ผสมผสานเพลย์ลิสต์สุดยูนีคเข้ากับการฝึกที่มีจังหวะเฉพาะตัวไม่เหมือนใคร',
    matchedWorkoutId: 'espresso-martini',
    glass: 'martini'
  },
  cruiser: {
    code: 'THE SUNDAY LOUNGE CRUISER',
    thCode: 'สายชิลล์เข้ากับทุกคน',
    enTitle: 'The Sunday Lounge Cruiser (THE LOUNGE CRUISER)',
    thTitle: 'เดอะ ซันเดย์ เลานจ์ ครูเซอร์ (THE LOUNGE CRUISER)',
    enTagline: '“Easy-going, adaptable, and always down for good music and good company.”',
    thTagline: '“สบายๆ ปรับตัวเก่ง เข้ากับทุกคนได้ง่าย ขอแค่มีเพลงเพราะและเพื่อนรู้ใจ”',
    enTraits: ['Zero-Stress Groove', 'All-Rounder', 'Good Vibes Only'],
    thTraits: ['จังหวะสบายไร้กดดัน', 'เล่นได้ทุกแนว', 'พลังบวกเต็มเปี่ยม'],
    enAnalysis: 'You bring effortless warmth wherever you go—keeping fitness fun, flexible, and always paired with great music and good friends.',
    thAnalysis: 'คุณพกพาความสบายใจไปในทุกที่ ทำให้การออกกำลังกายเป็นเรื่องสนุก ยืดหยุ่น และเต็มไปด้วยเสียงเพลงกับมิตรภาพดีๆ',
    matchedWorkoutId: 'aperol-spritz',
    glass: 'spritz'
  }
};

// ---- Apple Health via iOS Shortcut ----
// Paste your iCloud Shortcut share link here (e.g. 'https://www.icloud.com/shortcuts/xxxxxxxx').
var APPLE_HEALTH_SHORTCUT_URL = '';
var APPLE_HEALTH_SHORTCUT_NAME = 'Log Boogie & Burn';

var PHASE_AREA_KEYS = { full: 'Full Body', lower: 'Lower Body', upper: 'Upper Body', core: 'Core', cardio: 'Cardio' };

var ENERGY_ORDER = ['Energetic', 'Active', 'Neutral', 'Lazy'];
var SHUFFLE_ENERGY_ON = 'py-2 px-1 rounded-xl retro-border text-[11px] font-bold retro-btn bg-mustard text-nocturnal';
var SHUFFLE_ENERGY_OFF = 'py-2 px-1 rounded-xl retro-border-soft text-[11px] font-bold retro-btn bg-nocturnal text-cream';
var SHUFFLE_AREA_ON = 'py-1.5 px-1 rounded-xl retro-border text-[11px] font-bold leading-tight retro-btn bg-mustard text-nocturnal';
var SHUFFLE_AREA_OFF = 'py-1.5 px-1 rounded-xl retro-border-soft text-[11px] font-bold leading-tight retro-btn bg-nocturnal text-cream';

// ---- Story photo: accept any image format, then crop / rescale before attaching ----
var PHOTO_WORK_MAX = 2400;           // longest side of the decoded working copy
var STORY_OUT_W = 1080;              // Story canvas size (9:16)
var STORY_OUT_H = 1920;

var MENU_PILL_ON = 'py-1.5 px-1 rounded-xl retro-border font-mono text-[10px] font-bold bg-mustard text-nocturnal retro-btn';
var MENU_PILL_OFF = 'py-1.5 px-1 rounded-xl retro-border-soft font-mono text-[10px] font-bold bg-nocturnal text-cream retro-btn';

var TIP_TIERS = {
  29:  { en: '💧 29฿ • Lime Twist',      th: '💧 29฿ • เติมมะนาวสดชื่น',   badgeEn: '💧 LIME TWIST • 29.00 THB',       badgeTh: '💧 เติมมะนาวสดชื่น • 29.00 บาท' },
  49:  { en: '☕ 49฿ • Espresso Shot',   th: '☕ 49฿ • ช็อตเอสเพรสโซ',      badgeEn: '☕ ESPRESSO SHOT • 49.00 THB',    badgeTh: '☕ ช็อตเอสเพรสโซ • 49.00 บาท' },
  99:  { en: '🍸 99฿ • Happy Hour',      th: '🍸 99฿ • แฮปปี้อาวร์',        badgeEn: '🍸 HAPPY HOUR • 99.00 THB',       badgeTh: '🍸 แฮปปี้อาวร์ • 99.00 บาท' },
  159: { en: '🥃 159฿ • Double Pour',    th: '🥃 159฿ • ดับเบิลช็อตจัดเต็ม', badgeEn: '🥃 DOUBLE POUR • 159.00 THB',     badgeTh: '🥃 ดับเบิลช็อตจัดเต็ม • 159.00 บาท' },
  399: { en: '🍾 399฿ • Top-Shelf',      th: '🍾 399฿ • ท็อปเชลฟ์พรีเมียม', badgeEn: '🍾 TOP-SHELF BOTTLE • 399.00 THB', badgeTh: '🍾 ท็อปเชลฟ์พรีเมียม • 399.00 บาท' },
  699: { en: '🪩 699฿ • VIP Disco Booth', th: '🪩 699฿ • โต๊ะ VIP หน้าฟลอร์', badgeEn: '🪩 VIP DISCO BOOTH • 699.00 THB', badgeTh: '🪩 โต๊ะ VIP หน้าฟลอร์ • 699.00 บาท' },
  999: { en: '👑 999฿ • Buy The Bar',    th: '👑 999฿ • เหมาบาร์เลี้ยงทั้งร้าน', badgeEn: '👑 BUY THE BAR • 999.00 THB',     badgeTh: '👑 เหมาบาร์เลี้ยงทั้งร้าน • 999.00 บาท' },
  0:   { en: '✨ Any Amount',            th: '✨ ระบุยอดเอง',             badgeEn: '✨ ANY AMOUNT • PAYER TO SPECIFY', badgeTh: '✨ ระบุยอดเองตามใจชอบ' }
};

var MG_CATEGORY_TH = {
  'Squats & Lunges': 'สควอทและลันจ์',
  'Hinges & Glutes': 'ฮินจ์และก้น',
  'Pull & Shoulders': 'ท่าดึงและหัวไหล่',
  'Push & Power': 'ท่าดันและพลัง',
  'Core & Conditioning': 'แกนกลางลำตัวและคอนดิชันนิ่ง',
  'Accessory / Swaps': 'ท่าเสริมและท่าสลับ',
  'Warm-Up': 'วอร์มอัพ',
  'Cool-Down': 'คูลดาวน์'
};

var MG_TITLE_SPECIAL = {
  'y-t-w-raise': 'Y-T-W Raise',
  'v-up': 'V-Up',
  'push-up': 'Push-Up',
  'sit-up': 'Sit-Up',
  'db-squat-to-press': 'DB Squat-to-Press',
  'rdl-to-drop-squat': 'RDL-to-Drop-Squat',
  'bent-over-db-row': 'Bent-Over DB Row',
  'single-arm-db-row': 'Single-Arm DB Row',
  'db-pull-over': 'DB Pull-Over',
  'band-pull-apart': 'Band Pull-Apart',
  'leg-drop-hip-raise': 'Leg Drop + Hip Raise',
  'db-clean-and-press': 'DB Clean & Press'
};

// Supplemental aliases for recipe wording that moves.json keys don't cover yet
// (e.g. "10 DB Rows + 8 Russian Twists"). Multi-word only, so no short collisions.
var MG_EXTRA_KEYS = {
  'bent-over-db-row': ['db row']
};
