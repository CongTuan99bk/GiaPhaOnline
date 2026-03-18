// ============ FAMILY TREE PAGE ============
async function renderTree() {
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="container">
    <div class="page-header">
      <h1 class="page-title">Phả Đồ Gia Tộc</h1>
      <div class="page-title-line"></div>
    </div>
    ${!API.isLoggedIn() ? `<div class="login-notice"><i class="fas fa-lock"></i> Bạn đang xem phả đồ ở chế độ giới hạn. <a href="#" onclick="showLogin();return false;">Đăng nhập</a> để xem đầy đủ thông tin chi tiết của từng thành viên.</div>` : ''}
    <div class="tree-search">
      <input type="text" id="treeSearchInput" placeholder="Tìm thành viên trong phả đồ..." style="flex:1">
      <button class="btn-secondary" onclick="searchInTree()"><i class="fas fa-search"></i></button>
      ${API.isAdmin() ? `<button class="btn-primary" onclick="showMemberForm()"><i class="fas fa-plus"></i> Thêm thành viên</button>` : ''}
    </div>
    <div style="position:relative">
      <div id="treeContainer">
        <div id="treeControls" class="tree-controls">
          <button class="tree-btn" onclick="treeZoomIn()" title="Phóng to"><i class="fas fa-plus"></i></button>
          <button class="tree-btn" onclick="treeZoomOut()" title="Thu nhỏ"><i class="fas fa-minus"></i></button>
          <button class="tree-btn" onclick="treeReset()" title="Về giữa"><i class="fas fa-crosshairs"></i></button>
          <button class="tree-btn" onclick="treeFullscreen()" title="Toàn màn hình"><i class="fas fa-expand"></i></button>
        </div>
        <svg id="treeSvg" width="100%" height="100%"></svg>
      </div>
    </div>
    <div style="margin-top:.8rem;display:flex;gap:1.5rem;flex-wrap:wrap;color:var(--text3);font-size:.8rem">
      <span>💡 Cuộn để zoom, kéo để di chuyển, nhấp vào thành viên để xem chi tiết</span>
      <span>👨 Nam &nbsp;👩 Nữ &nbsp;</span>
      <span style="color:#27ae60">● Còn sống</span> &nbsp;
      <span style="color:#888">● Đã mất</span>
    </div>
  </div>`;
  
  await drawFamilyTree();
}

let treeZoom = null;
let treeSvgSelection = null;

async function drawFamilyTree() {
  const svg = document.getElementById('treeSvg');
  if (!svg) return;

  const container = document.getElementById('treeContainer');
  const W = container.clientWidth || 900;
  const H = container.clientHeight || 600;

  try {
    const members = await API.get('/members/tree');
    if (!members.length) {
      svg.innerHTML = `<text x="${W/2}" y="${H/2}" fill="#888" text-anchor="middle" font-size="16">Chưa có thành viên nào. Vui lòng thêm thành viên.</text>`;
      return;
    }

    // Build hierarchy
    const membersById = {};
    members.forEach(m => membersById[m.id] = m);

    // Find roots (no father, no mother)
    const hasParent = new Set();
    members.forEach(m => {
      if (m.father_id) hasParent.add(m.id);
      if (m.mother_id) hasParent.add(m.id);
    });
    
    let roots = members.filter(m => !hasParent.has(m.id));
    if (!roots.length) roots = [members[0]];

    // Build tree data with D3 hierarchy
    function buildNode(m, depth = 0, visited = new Set()) {
      if (!m || visited.has(m.id)) return null;
      visited.add(m.id);
      const children = members.filter(c => c.father_id === m.id || c.mother_id === m.id);
      return {
        id: m.id,
        name: m.name,
        gender: m.gender,
        status: m.status,
        avatar: m.avatar,
        generation: m.generation,
        birth_date: m.birth_date,
        spouse_id: m.spouse_id,
        children: children.map(c => buildNode(c, depth+1, visited)).filter(Boolean)
      };
    }

    const root = roots.length === 1
      ? buildNode(roots[0])
      : { id: 0, name: 'Gia Tộc', children: roots.map(r => buildNode(r)).filter(Boolean), gender:'other', status:'alive', generation:0 };

    const NODE_W = 140, NODE_H = 80, H_GAP = 30, V_GAP = 60;

    const hierarchy = d3.hierarchy(root);
    const treeLayout = d3.tree().nodeSize([NODE_W + H_GAP, NODE_H + V_GAP]);
    treeLayout(hierarchy);

    const nodes = hierarchy.descendants();
    const links = hierarchy.links();

    const xs = nodes.map(n => n.x);
    const ys = nodes.map(n => n.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const treeW = maxX - minX + NODE_W + 80;
    const treeH = maxY - minY + NODE_H + 80;

    const svgSel = d3.select('#treeSvg');
    svgSel.selectAll('*').remove();
    svgSel.attr('width', W).attr('height', H);

    const defs = svgSel.append('defs');
    // Define clip path for avatar
    defs.append('clipPath').attr('id', 'avatarClip')
      .append('circle').attr('r', 20);

    const zoom = d3.zoom()
      .scaleExtent([0.15, 3])
      .on('zoom', (event) => g.attr('transform', event.transform));
    treeZoom = zoom;
    treeSvgSelection = svgSel;
    svgSel.call(zoom);

    const g = svgSel.append('g');
    const offsetX = W/2 - (minX + maxX)/2;
    const offsetY = 60 - minY;
    g.attr('transform', `translate(${offsetX},${offsetY})`);

    // Draw links
    g.selectAll('.tree-link')
      .data(links)
      .enter().append('path')
      .attr('class', 'tree-link')
      .attr('fill', 'none')
      .attr('stroke', '#3a3020')
      .attr('stroke-width', 1.5)
      .attr('d', d3.linkVertical()
        .x(d => d.x)
        .y(d => d.y)
      );

    // Draw spouse lines
    nodes.forEach(n => {
      if (n.data.spouse_id && membersById[n.data.spouse_id]) {
        const spouseNode = nodes.find(nd => nd.data.id === n.data.spouse_id);
        if (spouseNode && n.data.id < n.data.spouse_id) {
          g.append('line')
            .attr('x1', n.x).attr('y1', n.y)
            .attr('x2', spouseNode.x).attr('y2', spouseNode.y)
            .attr('stroke', '#c9a84c').attr('stroke-width', 1).attr('stroke-dasharray', '4,3').attr('opacity', 0.5);
        }
      }
    });

    const isLoggedIn = API.isLoggedIn();

    // Draw nodes
    const nodeG = g.selectAll('.tree-node')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'tree-node')
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        if (d.data.id > 0) {
          if (isLoggedIn) showMemberDetail(d.data.id);
          else showLogin();
        }
      });

    // Node card background
    nodeG.append('rect')
      .attr('x', -NODE_W/2).attr('y', -NODE_H/2)
      .attr('width', NODE_W).attr('height', NODE_H)
      .attr('rx', 8).attr('ry', 8)
      .attr('fill', d => d.data.id === 0 ? '#1a1206' : (d.data.gender === 'female' ? '#140a12' : '#0a100d'))
      .attr('stroke', d => d.data.status === 'alive' ? '#27ae60' : (d.data.status === 'deceased' ? '#555' : '#c9a84c'))
      .attr('stroke-width', 1.5)
      .on('mouseover', function() { d3.select(this).attr('stroke-width', 2.5); })
      .on('mouseout', function(event, d) { d3.select(this).attr('stroke-width', 1.5); });

    // Avatar or icon
    nodeG.each(function(d) {
      const node = d3.select(this);
      if (d.data.avatar) {
        const clipId = `clip-${d.data.id}`;
        svgSel.select('defs').append('clipPath').attr('id', clipId)
          .append('circle').attr('cx', -NODE_W/2 + 28).attr('cy', 0).attr('r', 18);
        node.append('image')
          .attr('href', d.data.avatar)
          .attr('x', -NODE_W/2 + 10).attr('y', -18)
          .attr('width', 36).attr('height', 36)
          .attr('clip-path', `url(#${clipId})`);
      } else {
        node.append('text')
          .attr('x', -NODE_W/2 + 28).attr('y', 6)
          .attr('text-anchor', 'middle')
          .attr('font-size', '22px')
          .text(d.data.gender === 'female' ? '👩' : (d.data.id === 0 ? '⚜' : '👨'));
      }
    });

    // Name
    nodeG.append('text')
      .attr('x', -NODE_W/2 + 56).attr('y', -8)
      .attr('font-size', '11px').attr('font-weight', '600')
      .attr('fill', '#e8e0d0')
      .text(d => d.data.name ? (d.data.name.length > 14 ? d.data.name.slice(0,13)+'…' : d.data.name) : '');

    // Birth date (hidden if not logged in)
    nodeG.append('text')
      .attr('x', -NODE_W/2 + 56).attr('y', 8)
      .attr('font-size', '9px').attr('fill', '#888070')
      .text(d => isLoggedIn
        ? (d.data.birth_date ? d.data.birth_date.slice(0,4) : '')
        : '');

    // Lock icon for guests
    nodeG.filter(d => d.data.id > 0).append('text')
      .attr('x', NODE_W/2 - 24).attr('y', NODE_H/2 - 10)
      .attr('font-size', '9px').attr('fill', '#666')
      .attr('text-anchor', 'middle')
      .text(() => isLoggedIn ? '' : '🔒');

    // Generation badge
    nodeG.append('text')
      .attr('x', NODE_W/2 - 8).attr('y', -NODE_H/2 + 12)
      .attr('text-anchor', 'end')
      .attr('font-size', '8px').attr('fill', '#c9a84c')
      .text(d => d.data.generation ? `Đ${d.data.generation}` : '');

    // Status dot
    nodeG.append('circle')
      .attr('cx', NODE_W/2 - 8).attr('cy', NODE_H/2 - 10)
      .attr('r', 4)
      .attr('fill', d => d.data.status === 'alive' ? '#27ae60' : (d.data.status === 'deceased' ? '#555' : '#c9a84c'));

  } catch(e) {
    svg.innerHTML = `<text x="50%" y="50%" fill="#e74c3c" text-anchor="middle" font-size="14">${e.message}</text>`;
  }
}

function treeZoomIn() {
  if (treeZoom && treeSvgSelection) treeSvgSelection.transition().call(treeZoom.scaleBy, 1.3);
}
function treeZoomOut() {
  if (treeZoom && treeSvgSelection) treeSvgSelection.transition().call(treeZoom.scaleBy, 0.75);
}
function treeReset() {
  if (treeZoom && treeSvgSelection) treeSvgSelection.transition().call(treeZoom.transform, d3.zoomIdentity);
}
function treeFullscreen() {
  const container = document.getElementById('treeContainer');
  if (!document.fullscreenElement) container.requestFullscreen?.();
  else document.exitFullscreen?.();
}

function searchInTree() {
  const q = document.getElementById('treeSearchInput').value.toLowerCase().trim();
  if (!q) return;
  d3.selectAll('.tree-node').each(function(d) {
    if (d.data.name && d.data.name.toLowerCase().includes(q)) {
      // Highlight
      d3.select(this).select('rect').attr('stroke', '#c9a84c').attr('stroke-width', 3);
      // Zoom to it
      if (treeSvgSelection && treeZoom) {
        const W = document.getElementById('treeContainer').clientWidth;
        const H = document.getElementById('treeContainer').clientHeight;
        treeSvgSelection.transition().duration(750).call(
          treeZoom.transform,
          d3.zoomIdentity.translate(W/2, H/2).scale(1.5).translate(-d.x, -d.y)
        );
      }
    } else {
      d3.select(this).select('rect').attr('stroke', d => d.data.status === 'alive' ? '#27ae60' : '#555').attr('stroke-width', 1.5);
    }
  });
}
