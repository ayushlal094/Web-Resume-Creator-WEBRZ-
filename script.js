let currentStep = 0;
let projects = [];

const steps = document.querySelectorAll('.step');

function showStep() {
  steps.forEach(s => s.classList.remove('active'));
  if (currentStep < 0) currentStep = 0;
  if (currentStep >= steps.length) currentStep = steps.length - 1;
  steps[currentStep].classList.add('active');
}

showStep();

function nextStep() { currentStep++; showStep(); }
function prevStep() { currentStep--; showStep(); }

// element refs
const projectNameEl = document.getElementById('projectName');
const projectLinkEl = document.getElementById('projectLink');
const projectListEl = document.getElementById('projectList');

function addProject() {
  const pname = projectNameEl.value.trim();
  const plink = projectLinkEl.value.trim();
  if (!pname || !plink) return;
  projects.push({ pname, plink });
  const li = document.createElement('li');
  li.textContent = pname;
  projectListEl.appendChild(li);
  projectNameEl.value = '';
  projectLinkEl.value = '';
}

function generateResume() {
  document.getElementById('form').style.display = 'none';
  document.getElementById('resume').classList.remove('hidden');
  // expand resume to full page
  document.body.classList.add('show-resume');

  const get = id => document.getElementById(id);

  get('rName').innerText = get('name').value;
  get('rDesignation').innerText = get('designation').value;
  get('rAddress').innerText = get('address').value;

  // social / links
  const ln = get('linkedin').value.trim();
  const gh = get('github').value.trim();
  const em = get('email') ? get('email').value.trim() : '';
  const web = get('website').value.trim();
  const mob = get('mobile').value.trim();

  if (ln) get('rLinkedIn').href = ln;
  if (gh) get('rGitHub').href = gh;
  if (web) { get('rWebsite').href = web; get('rWebsite').textContent = web.replace(/^https?:\/\//,''); }
  if (mob) { get('rWhatsApp').href = 'https://wa.me/' + mob.replace(/[^0-9]/g,''); }

  // disable social anchors when link not provided
  const bindDisabled = (elId, hasLink) => {
    const el = get(elId);
    if (!el) return;
    if (hasLink) el.classList.remove('disabled'); else el.classList.add('disabled');
  };
  bindDisabled('rLinkedIn', !!ln);
  bindDisabled('rGitHub', !!gh);
  bindDisabled('rWhatsApp', !!mob);
  bindDisabled('rEmail', !!em);

  if (em) get('rEmail').href = 'mailto:' + em;

  get('r10').innerText = get('tenth').value;
  get('r10Board').innerText = get('tenthBoard').value;
  get('r12').innerText = get('twelfth').value;
  get('r12Board').innerText = get('twelfthBoard').value;
  get('rCgpa').innerText = get('cgpa').value;

  get('rSkills').innerText = get('skills').value;
  get('rLanguages').innerText = get('languages').value;
  get('rHobbies').innerText = get('hobbies').value;

  // projects
  const rProjects = get('rProjects');
  rProjects.innerHTML = '';
  projects.forEach(p => {
    const btn = document.createElement('button');
    btn.innerText = p.pname;
    btn.onclick = () => window.open(p.plink, '_blank');
    rProjects.appendChild(btn);
  });
}

// Build a shareable URL that encodes resume data into the hash (#resume=BASE64)
function createShareLink() {
  const get = id => document.getElementById(id);
  const data = {
    name: get('name').value,
    designation: get('designation').value,
    address: get('address').value,
    mobile: get('mobile').value,
    email: get('email') ? get('email').value : '',
    linkedin: get('linkedin').value,
    github: get('github').value,
    website: get('website').value,
    tenth: get('tenth').value,
    tenthBoard: get('tenthBoard').value,
    twelfth: get('twelfth').value,
    twelfthBoard: get('twelfthBoard').value,
    cgpa: get('cgpa').value,
    skills: get('skills').value,
    languages: get('languages').value,
    hobbies: get('hobbies').value,
    projects: projects
  };
  // encode JSON safely
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
  location.hash = 'resume=' + encoded;
  const link = location.href;
  const shareEl = document.getElementById('shareLink');
  if (shareEl) shareEl.value = link;
}

function copyShareLink() {
  const shareEl = document.getElementById('shareLink');
  if (!shareEl) return;
  shareEl.select();
  try { navigator.clipboard.writeText(shareEl.value); alert('Link copied to clipboard'); }
  catch (e) { document.execCommand('copy'); alert('Link copied'); }
}

// On load: if URL has encoded resume data in hash, load and show it
document.addEventListener('DOMContentLoaded', ()=>{
  // existing image fallback logic
  document.querySelectorAll('.social-icon').forEach(img=>{
    img.onerror = () => {
      const alt = (img.alt||'').trim();
      const initials = alt.slice(0,2).toUpperCase() || 'LN';
      const span = document.createElement('span');
      span.className = 'social-fallback';
      span.textContent = initials;
      img.replaceWith(span);
    };
    setTimeout(()=>{ if (img.naturalWidth === 0) img.onerror(); },60);
  });

  if (location.hash && location.hash.indexOf('resume=') === 1) {
    try {
      const encoded = location.hash.split('=')[1];
      const json = decodeURIComponent(escape(atob(encoded)));
      const data = JSON.parse(json);
      // fill form fields and projects, then show resume
      if (data) {
        if (data.name) document.getElementById('name').value = data.name;
        if (data.designation) document.getElementById('designation').value = data.designation;
        if (data.address) document.getElementById('address').value = data.address;
        if (data.mobile) document.getElementById('mobile').value = data.mobile;
        if (data.email) document.getElementById('email').value = data.email;
        if (data.linkedin) document.getElementById('linkedin').value = data.linkedin;
        if (data.github) document.getElementById('github').value = data.github;
        if (data.website) document.getElementById('website').value = data.website;
        if (data.skills) document.getElementById('skills').value = data.skills;
        if (data.languages) document.getElementById('languages').value = data.languages;
        if (data.hobbies) document.getElementById('hobbies').value = data.hobbies;
        if (data.tenth) document.getElementById('tenth').value = data.tenth;
        if (data.tenthBoard) document.getElementById('tenthBoard').value = data.tenthBoard;
        if (data.twelfth) document.getElementById('twelfth').value = data.twelfth;
        if (data.twelfthBoard) document.getElementById('twelfthBoard').value = data.twelfthBoard;
        if (data.cgpa) document.getElementById('cgpa').value = data.cgpa;
        if (Array.isArray(data.projects)) {
          projects = data.projects.map(p=>({pname:p.pname||p.name||'', plink:p.plink||p.link||''}));
          const projectListEl = document.getElementById('projectList');
          projectListEl.innerHTML = '';
          projects.forEach(p=>{ if (p.pname) { const li = document.createElement('li'); li.textContent = p.pname; projectListEl.appendChild(li); } });
        }
        // generate resume view with loaded data
        generateResume();
        // put the share link into the input
        const shareEl = document.getElementById('shareLink'); if (shareEl) shareEl.value = location.href;
      }
    } catch (e) { console.warn('Unable to parse resume data from URL'); }
  }
});

// attach fallback for social images: if images fail to load, replace with initials badge
document.addEventListener('DOMContentLoaded', ()=>{
  document.querySelectorAll('.social-icon').forEach(img=>{
    img.onerror = () => {
      const alt = (img.alt||'').trim();
      const initials = alt.slice(0,2).toUpperCase() || 'LN';
      const span = document.createElement('span');
      span.className = 'social-fallback';
      span.textContent = initials;
      img.replaceWith(span);
    };
    // if image already attempted to load and is zero-sized, trigger fallback
    setTimeout(()=>{
      if (img.naturalWidth === 0) img.onerror();
    },60);
  });
});
