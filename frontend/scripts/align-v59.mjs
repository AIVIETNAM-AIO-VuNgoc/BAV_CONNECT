import fs from 'node:fs';

const changes = {
  'features/marketplace/marketplace-screen.tsx': [
    ['className="market-command"','className="market-controls"'],
    ['className="market-tools"','className="toolbar market-toolbar"'],
    ['className="search-box"','className="search-field"'],
    ['type="search" placeholder="Tìm giáo trình','className="search" type="search" placeholder="Tìm giáo trình'],
    ['mobile-filter-button','mobile-filter'],
    ['className="filter-tabs"','className="toolbar filter-tabs"'],
    ["className={type === key ? 'active' : ''}","className={`filter ${type === key ? 'active' : ''}`}"],
    ["'filters-collapsed'","'market-filter-collapsed'"],
    ['className="filter-side"','className="side filter-side"'],
    ['className="filter-side-heading"','className="filter-collapse"'],
    ['!collapsed && fields','!collapsed && <div className="filter-fields">{fields}</div>'],
    ['</aside><section>','</aside><section className="grow">'],
  ],
  'features/groups/groups-screen.tsx': [
    ['className="community-workspace"','className="panel chat unified-chat community-workspace"'],
    ['className="community-list"','className="side conversation-sidebar community-sidebar"'],
    ['className="community-pane"','className="chat-main community-pane"'],
    ['className="filter-tabs"','className="community-tabs"'],
  ],
  'features/chat/chat-screen.tsx': [
    ['`chat-layout ${compact', '`panel chat unified-chat ${compact'],
    ['className="chat-contacts"','className="side conversation-sidebar"'],
    ['className="filter-tabs"','className="conversation-tabs"'],
    ['className="chat-head"','className="chat-person"'],
    ['<form className="chat-form"','<form className="native-chat-form"'],
  ],
  'features/profile/profile-screen.tsx': [
    ['className="dashboard-layout"','className="social-profile own-profile"'],
    ['<section className="dashboard-content">','<section className="social-profile-content">'],
  ],
  'features/admin/admin-shell.tsx': [["? 'active' : ''","? 'selected' : ''"]],
  'features/admin/admin-screens.tsx': [['className="ac-dashboard-grid"','className="ac-dashboard-columns"']],
};
for (const [filename,replacements] of Object.entries(changes)) {
  const target='frontend/src/'+filename;
  let source=fs.readFileSync(target,'utf8');
  for (const [before,after] of replacements) source=source.replaceAll(before,after);
  fs.writeFileSync(target,source);
}
