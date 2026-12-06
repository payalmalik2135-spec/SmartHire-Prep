(function(){
  'use strict';

  /* ============================================================
     REALISTIC INTERVIEW STAGES — per interview-type stage plans
  ============================================================ */
  var STAGE_PLANS = {
    'Technical': ['Introduction', 'Skills & Background', 'Project Discussion', 'Technical', 'Problem Solving'],
    'HR': ['Introduction', 'Background', 'Behavioral', 'Situational'],
    'Mixed': ['Introduction', 'Background', 'Project Discussion', 'Technical', 'Problem Solving', 'Behavioral'],
    'Project Discussion': ['Introduction', 'Background', 'Project Overview', 'Technical', 'Technical Decisions'],
    'Problem Solving': ['Introduction', 'Background', 'Problem Solving', 'Technical Reasoning']
  };
  var DEFAULT_STAGE_PLAN = ['Introduction', 'Skills & Background', 'Project Discussion', 'Project Deep Dive', 'Technical', 'Problem Solving / Scenario', 'Behavioral'];

  function buildStagePlan(type, count){
    var stages = STAGE_PLANS[type] || DEFAULT_STAGE_PLAN;
    var n = stages.length;
    var stageForIndex = [stages[0]]; // question 1 is always the Introduction
    var remaining = count - 1;
    var otherCount = n - 1;
    if(otherCount <= 0 || remaining <= 0){
      while(stageForIndex.length < count) stageForIndex.push(stages[0]);
      return stageForIndex.slice(0, count);
    }
    var base = Math.floor(remaining / otherCount);
    var extra = remaining % otherCount;
    for(var i = 1; i < n; i++){
      var c = base + ((i - 1) < extra ? 1 : 0);
      for(var j = 0; j < c; j++) stageForIndex.push(stages[i]);
    }
    while(stageForIndex.length < count) stageForIndex.push(stages[n - 1]);
    stageForIndex = stageForIndex.slice(0, count);

    // Ask about the candidate's project only ONCE per interview. Any later project-style slot becomes a
    // different, non-project question (a general technical question for the role instead).
    var projectSeen = false;
    return stageForIndex.map(function(st){
      if(!isProjectStage(st)) return st;
      if(!projectSeen){ projectSeen = true; return st; }
      return 'Technical';
    });
  }

  // Stages whose question is about the candidate's own project(s).
  function isProjectStage(stage){
    return stage === 'Project Discussion' || stage === 'Project Overview' ||
           stage === 'Project Deep Dive' || stage === 'Challenges';
  }

  function stageGuidance(stage, cfg){
    var role = cfg.role;
    switch(stage){
      case 'Introduction':
        return 'This is the very FIRST question of the whole interview. Greet the candidate warmly and professionally, ' +
          'briefly mention you\'ll be conducting their interview today, and ask them to introduce themselves and their ' +
          'technical background. Do not ask anything technical yet.';
      case 'Skills & Background':
      case 'Background':
        return 'Ask about the candidate\'s technical skills and background relevant to a ' + role +
          ', building naturally on what they said in their introduction — e.g. which skills they\'re most confident in, ' +
          'or which concepts of a technology they mentioned they find hardest. Keep it conversational, not a quiz. ' +
          'Do NOT ask about their projects here; project questions come later.';
      case 'Project Discussion':
      case 'Project Overview':
        return 'Ask the candidate to describe a specific project. If a resume excerpt is provided above, reference a ' +
          'project, technology, internship, or piece of experience actually mentioned in it (e.g. "Tell me about the ' +
          'project you mentioned on your resume..."). If no resume is available, ask them to describe a relevant project ' +
          'or piece of experience for a ' + role + '. Keep it open-ended. This is the ONLY question about the ' +
          'candidate\'s projects in the whole interview, so make it count — every later question will be about something else.';
      case 'Technical Decisions':
        return 'Ask a technical decision / trade-off question a ' + role + ' faces in real work (for example choosing ' +
          'between two approaches, libraries or architectures, and justifying it). Base it on the role and the ' +
          'technologies the candidate has mentioned, but do NOT ask about their personal projects again and do not ' +
          'repeat any earlier question.';
      case 'Project Deep Dive':
      case 'Challenges':
        return 'Dig deeper into the specific project the candidate already described earlier in this interview. Ask about ' +
          'their architecture, why they chose a particular technology they mentioned, their specific contribution, the ' +
          'hardest technical problem they faced and how they solved it, trade-offs they considered, or how they\'d scale ' +
          'or improve it. Base this strictly on the project details the candidate has ALREADY given — do not invent new ' +
          'project details, and do not ask about a project they never mentioned.';
      case 'Technical':
        return 'Ask a challenging, realistic, role-specific technical question at ' + cfg.difficulty + ' difficulty for a ' +
          role + '. Avoid basic textbook definition questions like "What is X?" or "Define Y." Prefer scenario-based, ' +
          'reasoning, or trade-off questions a real interviewer would ask (e.g. debugging a production issue, optimizing ' +
          'a slow system, handling scale), grounded in the role, resume skills, and technologies already discussed.';
      case 'Problem Solving':
      case 'Problem Solving / Scenario':
      case 'Situational':
      case 'Scenario Questions':
        return 'Present ONE realistic workplace scenario relevant to a ' + role + ' — for example a production bug, a ' +
          'performance issue, a database problem, an API failure, a deployment problem, or conflicting requirements — ' +
          'and ask how the candidate would approach it. Adapt the scenario specifically to this role.';
      case 'Technical Reasoning':
        return 'Build directly on the problem-solving scenario the candidate just answered. Push them to reason further — ' +
          'ask about the time/space complexity of their approach, an alternative they didn\'t mention, or how their ' +
          'solution would hold up at larger scale. Keep it grounded in what they already said, specific to a ' + role + '.';
      case 'Behavioral':
        return 'Ask a realistic behavioral interview question using a format like "Tell me about a time you..." — for ' +
          'example handling a difficult technical problem, receiving critical feedback, or a tight deadline. Make ' +
          'it feel like a genuine interview question, not generic trivia.';
      default:
        return 'Ask a realistic, role-specific interview question for a ' + role + ', building on the conversation so far.';
    }
  }

  var FOLLOW_UP_LEAD_INS = [
    'That\'s interesting — let\'s dig into that a bit more.',
    'Good, I\'d like to explore that further.',
    'Got it, building on that —',
    'That\'s a useful detail — following up on it,'
  ];
  function pickFollowUpLeadIn(seed){
    return FOLLOW_UP_LEAD_INS[seed % FOLLOW_UP_LEAD_INS.length];
  }

  /* ============================================================
     JOB ROLE CATALOG — categorized, searchable
  ============================================================ */
  var ROLE_CATEGORIES = {
    'Software Development': ['Software Engineer','Software Developer','Associate Software Engineer','Graduate Software Engineer','Full Stack Developer','Frontend Developer','Backend Developer','Web Developer','Application Developer','Mobile App Developer','Android Developer','iOS Developer','React Developer','React Native Developer','Angular Developer','Vue.js Developer','Node.js Developer','Java Developer','Python Developer','C++ Developer','.NET Developer','JavaScript Developer','TypeScript Developer'],
    'Data & AI': ['Data Analyst','Data Scientist','Data Engineer','Machine Learning Engineer','AI Engineer','Generative AI Engineer','NLP Engineer','Computer Vision Engineer','Deep Learning Engineer','MLOps Engineer','Big Data Engineer','Business Intelligence Analyst','BI Developer','Analytics Engineer','AI/ML Research Engineer'],
    'Cloud & DevOps': ['Cloud Engineer','Cloud Developer','DevOps Engineer','Site Reliability Engineer (SRE)','Platform Engineer','Infrastructure Engineer','Cloud Architect','Solutions Architect','Kubernetes Engineer','AWS Cloud Engineer','Azure Cloud Engineer','Google Cloud Engineer','Release Engineer','Build Engineer'],
    'Cybersecurity': ['Cybersecurity Analyst','Security Engineer','Information Security Analyst','SOC Analyst','Application Security Engineer','Cloud Security Engineer','Network Security Engineer','Penetration Tester','Ethical Hacker','Security Consultant','Digital Forensics Analyst','Incident Response Analyst','Vulnerability Analyst'],
    'Database & Systems': ['Database Administrator (DBA)','Database Developer','SQL Developer','Database Engineer','Systems Engineer','Systems Administrator','Linux Administrator','Unix Administrator'],
    'Networking': ['Network Engineer','Network Administrator','NOC Engineer'],
    'Testing & Quality': ['QA Engineer','Software Test Engineer','Automation Test Engineer','QA Automation Engineer','SDET','Performance Test Engineer','API Test Engineer','Mobile App Tester','Manual Testing Engineer','Quality Assurance Analyst'],
    'Emerging Technologies': ['Blockchain Developer','Web3 Developer','Smart Contract Developer','IoT Developer','Embedded Software Engineer','Embedded Systems Engineer','Robotics Software Engineer','Game Developer','AR/VR Developer','Computer Graphics Engineer','Firmware Engineer'],
    'Architecture': ['Software Architect','Technical Architect','Enterprise Architect','Data Architect','Security Architect','Application Architect'],
    'Product & Technical Business': ['Product Analyst','Technical Product Manager','Associate Product Manager','Technical Business Analyst','Business Analyst','Systems Analyst','IT Analyst','IT Consultant','Technology Consultant','Solutions Consultant'],
    'Research': ['Research Engineer','Research Scientist','AI Research Scientist','Machine Learning Researcher','Computational Scientist']
  };

  var selectedRole = 'Software Engineer';
  var selectedRoleCategory = 'Software Development';
  var selectedInterviewType = null;

  var INTERVIEW_TYPE_LABELS = {
    'Technical': 'Technical Interview',
    'HR': 'HR Interview',
    'Project Discussion': 'Project Discussion',
    'Problem Solving': 'Problem Solving',
    'Mixed': 'Mixed Interview'
  };

  function renderRounds(){
    document.querySelectorAll('#rounds-grid .round-card').forEach(function(card){
      card.classList.toggle('is-selected', card.getAttribute('data-type') === selectedInterviewType);
    });
  }

  document.querySelectorAll('#rounds-grid .round-card').forEach(function(card){
    card.addEventListener('click', function(){
      selectedInterviewType = card.getAttribute('data-type');
      location.hash = '#setup';
    });
  });

  function refreshSetupSummary(){
    function val(name){ var el = document.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : null; }
    var typeEl = document.getElementById('summary-type');
    var roleEl = document.getElementById('summary-role');
    var diffEl = document.getElementById('summary-difficulty');
    var langEl = document.getElementById('summary-language');
    if(!typeEl) return;

    if(selectedInterviewType){
      typeEl.textContent = INTERVIEW_TYPE_LABELS[selectedInterviewType] || selectedInterviewType;
      typeEl.classList.remove('is-missing');
    } else {
      typeEl.textContent = 'Not selected';
      typeEl.classList.add('is-missing');
    }
    roleEl.textContent = selectedRole || 'Not selected';
    roleEl.classList.toggle('is-missing', !selectedRole);
    diffEl.textContent = val('difficulty') || 'Medium';
    langEl.textContent = val('language') || 'English';

    var heading = document.getElementById('setup-heading');
    if(heading){
      heading.textContent = selectedInterviewType
        ? ('Prepare for your ' + (INTERVIEW_TYPE_LABELS[selectedInterviewType] || selectedInterviewType))
        : 'Set up your interview';
    }
  }

  function renderSetup(){
    if(!selectedInterviewType){
      navigate('rounds', true);
      return;
    }
    refreshSetupSummary();
  }

  document.getElementById('btn-change-type').addEventListener('click', function(){
    location.hash = '#rounds';
  });
  document.getElementById('btn-change-role').addEventListener('click', function(){
    var search = document.getElementById('role-search');
    search.value = '';
    search.dispatchEvent(new Event('input'));
    search.scrollIntoView({ behavior: 'smooth', block: 'center' });
    search.focus();
  });

  document.querySelectorAll('#setup-difficulty input, #setup-language input').forEach(function(input){
    input.addEventListener('change', refreshSetupSummary);
  });

  function renderRoleSelector(){
    var wrap = document.getElementById('role-categories');
    var html = '';
    Object.keys(ROLE_CATEGORIES).forEach(function(cat, ci){
      var roles = ROLE_CATEGORIES[cat];
      html += '<div class="role-category" data-category="' + escapeHtml(cat) + '">' +
        '<div class="role-category-head" data-toggle="' + ci + '">' +
          '<h5>' + escapeHtml(cat) + ' <span class="role-count">(' + roles.length + ')</span></h5>' +
          '<span class="role-chevron">▾</span>' +
        '</div>' +
        '<div class="role-pills">' +
        roles.map(function(r, ri){
          var id = 'role-' + ci + '-' + ri;
          var checked = (cat === selectedRoleCategory && r === selectedRole) ? ' checked' : '';
          return '<input type="radio" name="role" id="' + id + '" value="' + escapeHtml(r) +
            '" data-category="' + escapeHtml(cat) + '"' + checked + '>' +
            '<label for="' + id + '" data-role-label="' + escapeHtml(r.toLowerCase()) + '">' + escapeHtml(r) + '</label>';
        }).join('') +
        '</div></div>';
    });
    wrap.innerHTML = html;

    wrap.querySelectorAll('.role-category-head').forEach(function(head){
      head.addEventListener('click', function(){
        head.parentElement.classList.toggle('collapsed');
      });
    });
    wrap.querySelectorAll('input[name="role"]').forEach(function(input){
      input.addEventListener('change', function(){
        selectedRole = input.value;
        selectedRoleCategory = input.getAttribute('data-category');
        document.getElementById('role-selected-hint').textContent = 'Selected: ' + selectedRole + ' (' + selectedRoleCategory + ')';
        refreshSetupSummary();
      });
    });
  }

  function wireRoleSearch(){
    document.getElementById('role-search').addEventListener('input', function(){
      var q = this.value.trim().toLowerCase();
      document.querySelectorAll('.role-category').forEach(function(catEl){
        var pills = catEl.querySelectorAll('.role-pills label');
        var anyMatch = false;
        pills.forEach(function(label){
          var match = !q || label.getAttribute('data-role-label').indexOf(q) !== -1;
          label.style.display = match ? '' : 'none';
          if(match) anyMatch = true;
        });
        catEl.hidden = !anyMatch;
        if(q && anyMatch) catEl.classList.remove('collapsed');
      });
    });
  }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
    });
  }

  renderRoleSelector();
  wireRoleSearch();

  /* ============================================================
     AI INTERVIEWER — voice state machine + speech synthesis
  ============================================================ */
  var IV_STATE = 'ready';
  var IV_LABELS = {
    ready: 'Ready',
    aiSpeaking: 'AI Speaking…',
    aiListening: 'Ready for your answer',
    processing: 'Processing…'
  };

  function setInterviewerState(s, label){
    IV_STATE = s;
    var el = document.getElementById('interviewer');
    if(el) el.className = 'interviewer state-' + s;
    var lbl = document.getElementById('interviewer-state-label');
    if(lbl) lbl.textContent = label || IV_LABELS[s] || 'Ready';
  }

  function setVoiceStatus(msg){
    var el = document.getElementById('voice-status');
    if(el) el.textContent = msg || '';
  }

  var TTS = (function(){
    var supported = ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance === 'function');
    var volume = 1;
    var currentUtter = null;

    function speak(text, onEnd){
      if(!supported){ onEnd && onEnd(); return false; }
      try{
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.volume = volume;
        u.rate = 0.98;
        u.pitch = 1;
        u.onstart = function(){ setInterviewerState('aiSpeaking'); setVoiceStatus('AI Speaking…'); };
        u.onend = function(){ setInterviewerState('aiListening'); setVoiceStatus(''); onEnd && onEnd(); };
        u.onerror = function(){ setInterviewerState('aiListening'); setVoiceStatus('Voice playback ran into an issue.'); onEnd && onEnd(); };
        currentUtter = u;
        window.speechSynthesis.speak(u);
        return true;
      }catch(e){ onEnd && onEnd(); return false; }
    }
    function pause(){ if(supported){ try{ window.speechSynthesis.pause(); }catch(e){} } }
    function resume(){ if(supported){ try{ window.speechSynthesis.resume(); }catch(e){} } }
    function stop(){ if(supported){ try{ window.speechSynthesis.cancel(); }catch(e){} } }
    function setVolume(v){ volume = v; if(currentUtter) currentUtter.volume = v; }
    function isSupported(){ return supported; }

    return { speak: speak, pause: pause, resume: resume, stop: stop, setVolume: setVolume, isSupported: isSupported };
  })();

  function initVoiceControls(){
    var controls = document.getElementById('voice-controls');
    if(!TTS.isSupported()){
      controls.setAttribute('data-unavailable', 'true');
      setVoiceStatus('Voice playback is unavailable. Read the question below.');
    } else {
      controls.removeAttribute('data-unavailable');
    }
    document.getElementById('voice-play').addEventListener('click', function(){
      if(!TTS.isSupported()) return;
      var st = Interview.current();
      if(st) speakCurrentQuestion(st);
    });
    document.getElementById('voice-pause').addEventListener('click', function(){ TTS.pause(); });
    document.getElementById('voice-replay').addEventListener('click', function(){
      var st = Interview.current();
      if(st) speakCurrentQuestion(st);
    });
    document.getElementById('voice-volume').addEventListener('input', function(e){
      TTS.setVolume(parseFloat(e.target.value));
    });
  }

  function fullQuestionText(q){
    return q.transition ? (q.transition + ' ' + q.text) : q.text;
  }

  function speakCurrentQuestion(st){
    if(!TTS.isSupported()){
      setInterviewerState('aiListening');
      setVoiceStatus('Voice playback is unavailable. Read the question below.');
      return;
    }
    setInterviewerState('processing', 'Loading question…');
    TTS.speak(fullQuestionText(st.questions[st.currentIndex]), function(){
      // onEnd already sets aiListening
    });
  }

  /* ============================================================
     MOBILE NAV
  ============================================================ */
  (function(){
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('nav.links');
    if(!toggle || !links) return;
    toggle.addEventListener('click', function(){
      var open = links.style.display === 'flex';
      links.style.display = open ? 'none' : 'flex';
      links.style.cssText += 'position:absolute; top:64px; left:0; right:0; flex-direction:column; gap:0; background:rgba(5,7,8,0.98); padding:10px 24px 20px; border-bottom:1px solid rgba(200,16,46,0.28); z-index:60;';
      links.querySelectorAll('a').forEach(function(a){ a.style.padding='12px 0'; });
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        if(window.innerWidth <= 860){ links.style.display = 'none'; }
      });
    });
  })();

  /* ============================================================
     PERSISTENCE LAYER — db capability with a localStorage fallback
  ============================================================ */
  /* ============================================================
     SUPABASE CONFIG — paste your project's URL and PUBLIC anon key
     here. The anon key is safe to ship in browser code by design;
     Row Level Security (see the SQL you were given) is what
     actually enforces per-user access, never this key alone.
     NEVER put a service_role key here or anywhere in this file.
  ============================================================ */
  var SUPABASE_URL = 'YOUR_SUPABASE_URL';
  var SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

  function isSupabaseConfigured(){
    return !!(SUPABASE_URL && SUPABASE_ANON_KEY &&
      SUPABASE_URL.indexOf('YOUR_SUPABASE_URL') === -1 &&
      SUPABASE_ANON_KEY.indexOf('YOUR_SUPABASE_ANON_KEY') === -1);
  }

  var supa = null;
  if(isSupabaseConfigured() && window.supabase && typeof window.supabase.createClient === 'function'){
    try{ supa = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY); }catch(e){ supa = null; }
  }

  var NOT_CONFIGURED_MSG = 'Supabase authentication is not configured yet.';

  /* ============================================================
     AUTH — simple name sign-in (no password, no email).
     One source of truth for auth state, consumed by every page.
  ============================================================ */
  var Auth = (function(){
    var KEY = 'smarthire_user_v1';     // localStorage key for the signed-in name
    var current = null;                // { id, name, created_at } or null
    var listeners = [];

    function notify(event){ listeners.forEach(function(fn){ try{ fn(event); }catch(e){} }); }
    function onChange(fn){ listeners.push(fn); }

    function load(){
      try{ current = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){ current = null; }
    }
    function persist(){
      try{ localStorage.setItem(KEY, JSON.stringify(current)); }catch(e){}
    }
    // Same name (ignoring case/spaces) -> same id -> same saved history on this device.
    function idFromName(name){
      return name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u00c0-\uffff-]/g, '');
    }

    function init(){ load(); return Promise.resolve(); }
    // There is no cloud account in name sign-in, so cloud features stay off.
    function isConfigured(){ return false; }
    function isAuthenticated(){ return !!current; }
    function user(){ return current ? { id: current.id, email: '', created_at: current.created_at, user_metadata: {} } : null; }
    function profile(){ return current ? { full_name: current.name, created_at: current.created_at } : null; }
    function displayName(){ return current ? current.name : ''; }

    function signIn(name){
      name = (name || '').trim().replace(/\s+/g, ' ');
      if(name.length < 2) throw { message: 'Please enter your name (at least 2 characters).' };
      var id = idFromName(name);
      if(!id) throw { message: 'Please use letters or numbers in your name.' };
      // Keep the original sign-up date if this name signed in on this device before.
      var created = new Date().toISOString();
      try{
        var known = JSON.parse(localStorage.getItem(KEY + '_' + id) || 'null');
        if(known && known.created_at) created = known.created_at;
        localStorage.setItem(KEY + '_' + id, JSON.stringify({ created_at: created }));
      }catch(e){}
      current = { id: id, name: name, created_at: created };
      persist();
      notify('SIGNED_IN');
    }

    async function updateName(name){
      if(!current) throw { message: 'Please sign in first.' };
      name = (name || '').trim().replace(/\s+/g, ' ');
      if(name.length < 2) throw { message: 'Please enter your name (at least 2 characters).' };
      current.name = name;      // id stays the same so history is kept
      persist();
      notify('PROFILE_UPDATED');
    }

    async function signOut(){
      current = null;
      try{ localStorage.removeItem(KEY); }catch(e){}
      notify('SIGNED_OUT');
    }

    return {
      init: init, isConfigured: isConfigured, isAuthenticated: isAuthenticated,
      user: user, profile: profile, displayName: displayName,
      signIn: signIn, updateName: updateName, signOut: signOut, onChange: onChange
    };
  })();

  /* ============================================================
     CLOUD INTERVIEWS — Supabase-backed, per-user, RLS-protected
     persistence for interviews + interview_answers. Replaces the
     old localStorage-only interview history.
  ============================================================ */
  var CloudInterviews = (function(){
    function requireUser(){
      var u = Auth.user();
      if(!supa || !u) throw { message: NOT_CONFIGURED_MSG };
      return u;
    }

    async function createInterview(cfg){
      var u = requireUser();
      var row = {
        user_id: u.id,
        job_role: cfg.role,
        interview_type: cfg.type,
        difficulty: cfg.difficulty,
        language: cfg.language,
        question_count: cfg.count,
        answered_count: 0,
        status: 'in_progress',
        started_at: new Date().toISOString()
      };
      var res = await supa.from('interviews').insert(row).select().single();
      if(res.error) throw { message: 'Could not start a saved interview session. Please try again.' };
      return res.data.id;
    }

    async function saveAnswer(interviewId, q, answerText, answerMode, evaln, questionNumber){
      if(!supa || !Auth.user()) return; // best-effort — never blocks the interview itself
      try{
        await supa.from('interview_answers').insert({
          interview_id: interviewId,
          user_id: Auth.user().id,
          question_id: q.id || null,
          question_number: questionNumber,
          question: q.text,
          answer: answerText,
          answer_mode: answerMode,
          category: q.category || null,
          topic: q.topic || null,
          difficulty: q.difficulty || null,
          correctness: evaln.correctness || null,
          score: evaln.score,
          technical_score: evaln.technical,
          communication_score: evaln.communication,
          english_score: (typeof evaln.englishScore === 'number' ? evaln.englishScore : null),
          what_was_good: evaln.goodPoints || null,
          what_was_wrong: evaln.improvements || null,
          correct_answer: evaln.correctAnswer || null,
          better_interview_answer: evaln.betterAnswer || null,
          interview_tip: evaln.tip || null,
          follow_up_question: evaln.followUpQuestion || null
        });
        await supa.from('interviews').update({ answered_count: questionNumber }).eq('id', interviewId);
      }catch(e){ /* non-fatal */ }
    }

    async function complete(interviewId, report){
      if(!supa || !Auth.user()) return;
      try{
        await supa.from('interviews').update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          overall_score: report.overallScore,
          technical_score: report.technical,
          communication_score: report.communication,
          english_score: report.englishScore
        }).eq('id', interviewId);
      }catch(e){ /* non-fatal */ }
    }

    async function abandon(interviewId){
      if(!supa || !Auth.user() || !interviewId) return;
      try{ await supa.from('interviews').update({ status: 'abandoned' }).eq('id', interviewId); }catch(e){}
    }

    async function list(){
      if(!supa || !Auth.user()) return [];
      try{
        var res = await supa.from('interviews').select('*')
          .eq('status', 'completed')
          .order('completed_at', { ascending: false })
          .limit(50);
        return res.error ? [] : (res.data || []);
      }catch(e){ return []; }
    }

    async function getWithAnswers(interviewId){
      if(!supa || !Auth.user()) return null;
      try{
        var interviewRes = await supa.from('interviews').select('*').eq('id', interviewId).single();
        if(interviewRes.error) return null;
        var answersRes = await supa.from('interview_answers').select('*')
          .eq('interview_id', interviewId).order('question_number', { ascending: true });
        return { interview: interviewRes.data, answers: answersRes.error ? [] : (answersRes.data || []) };
      }catch(e){ return null; }
    }

    return { createInterview: createInterview, saveAnswer: saveAnswer, complete: complete, abandon: abandon, list: list, getWithAnswers: getWithAnswers };
  })();

  /* ============================================================
     LOCAL PRACTICE MODE — used only while Supabase isn't configured,
     so the interview engine, dashboard, and report stay fully
     testable without an external account. This is plainly local-only
     data and is never shown as if it belonged to a real account, and
     is never used once Supabase is actually configured.
  ============================================================ */
  var LocalPractice = (function(){
    // One list per signed-in name, so different names don't see each other's results.
    function keyFor(){ var u = Auth.user(); return 'smarthire_local_practice_v2_' + (u ? u.id : 'guest'); }
    function list(){
      try{ return JSON.parse(localStorage.getItem(keyFor()) || '[]'); }
      catch(e){ return []; }
    }
    function save(report){
      try{
        var items = list();
        items.unshift(report);
        localStorage.setItem(keyFor(), JSON.stringify(items.slice(0, 50)));
        return true;
      }catch(e){ return false; }
    }
    return { list: list, save: save };
  })();

  /* ============================================================
     AI LAYER — sample capability, with a clear unavailable state
  ============================================================ */
  var AI = (function(){
    // AI works in two ways:
    //  1. Inside Claude's page: window.claude provides the AI directly.
    //  2. On your own computer / hosting: the page calls /api/ai, which server.js forwards to the
    //     Anthropic API using the key stored in your .env file (the key never reaches the browser).
    var sampleFn = null, checked = false, available = false, useServer = false;

    async function init(){
      if(checked) return available;
      checked = true;
      try{
        if(window.claude && typeof window.claude.use === 'function'){
          sampleFn = await window.claude.use('sample');
          available = !!sampleFn;
        }
        if(!available && /^https?:$/.test(location.protocol)){
          useServer = true;      // served by server.js (or any host that provides /api/ai)
          available = true;
        }
      }catch(e){ available = false; }
      return available;
    }

    async function askViaServer(prompt){
      var res;
      try{
        res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: prompt })
        });
      }catch(e){
        throw { code: 'network', message: 'Cannot reach the AI server. Start it with "node server.js" and open http://localhost:3000.' };
      }
      var data = null;
      try{ data = await res.json(); }catch(e){}
      if(!res.ok){
        var msg = (data && data.error) || 'AI evaluation is currently unavailable.';
        throw { code: res.status === 429 ? 'rate_limited' : 'upstream_error', message: msg };
      }
      return data;
    }

    async function askJson(prompt){
      var ok = await init();
      if(!ok) throw { code: 'not_declared', message: 'AI evaluation is currently unavailable. Please configure the AI service.' };
      if(useServer) return askViaServer(prompt);
      try{
        return await sampleFn.json(prompt, { modelTier: 'default' });
      }catch(e){
        var friendly = 'AI evaluation is currently unavailable. Please configure the AI service.';
        if(e && e.code === 'rate_limited') friendly = 'The AI service is busy right now. Please wait a moment and try again.';
        if(e && e.code === 'not_granted') friendly = 'AI evaluation is currently unavailable. Please configure the AI service.';
        throw { code: (e && e.code) || 'upstream_error', message: friendly };
      }
    }

    return { askJson: askJson, isAvailable: init };
  })();

  /* ============================================================
     QUESTION BANK — role + interview-type banks stored as separate
     JSON data files (bank/<role>/<type>.json), NOT inside this page.
     Only the file for the selected role and type is fetched, and
     only when an interview needs it. If a bank file is missing or
     cannot be loaded, the interview falls back to live AI question
     generation, so nothing breaks.
  ============================================================ */
  var QuestionBank = (function(){
    var BASE = 'bank/';
    var TYPE_SLUGS = { 'Technical':'technical', 'HR':'hr', 'Project Discussion':'project', 'Problem Solving':'problem', 'Mixed':'mixed' };
    var manifestPromise = null;
    var cache = {};   // 'role-slug/type-slug' -> array of questions (or null if unavailable)

    function slugify(role){ return String(role || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

    function loadManifest(){
      if(!manifestPromise){
        manifestPromise = fetch(BASE + 'manifest.json', { cache: 'no-cache' })
          .then(function(r){ if(!r.ok) throw new Error('no manifest'); return r.json(); })
          .catch(function(){ return null; });
      }
      return manifestPromise;
    }

    // Loads the bank file for this role + type; resolves to an array, or null if none exists.
    async function ensure(role, type){
      var rs = slugify(role), ts = TYPE_SLUGS[type];
      if(!ts) return null;
      var key = rs + '/' + ts;
      if(key in cache) return cache[key];
      var m = await loadManifest();
      var entry = m && m.roles && m.roles[rs];
      if(!entry || !entry.types[ts] || !entry.types[ts].valid){ cache[key] = null; return null; }
      try{
        var res = await fetch(BASE + rs + '/' + ts + '.json');
        if(!res.ok) throw new Error('missing');
        var data = await res.json();
        cache[key] = Array.isArray(data) && data.length ? data : null;
      }catch(e){ cache[key] = null; }
      return cache[key];
    }

    // ---- Per-user "already asked" tracking (kept per signed-in name on this device) ----
    function askedKey(){ var u = Auth.user(); return 'smarthire_asked_ids_v1_' + (u ? u.id : 'guest'); }
    function askedMap(){ try{ return JSON.parse(localStorage.getItem(askedKey()) || '{}'); }catch(e){ return {}; } }
    function markAsked(id){
      try{ var m = askedMap(); m[id] = Date.now(); localStorage.setItem(askedKey(), JSON.stringify(m)); }catch(e){}
    }

    // Pick one question: unasked first (never repeat within a session), matching difficulty and the
    // least-used topic preferred. Only re-uses previously asked questions once the unasked ones run out.
    function pick(list, opts){
      var asked = askedMap();
      var inSession = opts.sessionIds || {};
      var pool = list.filter(function(q){ return !inSession[q.id]; });
      if(!pool.length) return null;
      var fresh = pool.filter(function(q){ return !asked[q.id]; });
      if(fresh.length) pool = fresh;
      else pool.sort(function(a, b){ return (asked[a.id] || 0) - (asked[b.id] || 0); }), pool = pool.slice(0, Math.max(1, Math.ceil(pool.length / 4)));
      var diffMatch = pool.filter(function(q){ return q.difficulty === opts.difficulty; });
      if(diffMatch.length) pool = diffMatch;
      var used = opts.usedTopics || {};
      var least = Math.min.apply(null, pool.map(function(q){ return used[q.topic] || 0; }));
      pool = pool.filter(function(q){ return (used[q.topic] || 0) === least; });
      return pool[Math.floor(Math.random() * pool.length)];
    }

    return { ensure: ensure, pick: pick, markAsked: markAsked, loadManifest: loadManifest, slugify: slugify };
  })();

  /* ============================================================
     ROUTER
  ============================================================ */
  var PAGES = ['marketing', 'signin', 'profile', 'rounds', 'setup', 'session', 'report', 'dashboard', 'history', 'qbank'];
  var PROTECTED_PAGES = ['dashboard', 'setup', 'session', 'report', 'history', 'profile'];
  var ANCHORS = ['features', 'how-it-works', 'interview', 'about'];
  var previousHash = 'home';
  var suppressLeaveConfirm = false;
  var pendingRedirectHash = null;
  var currentInterviewId = null; // Supabase row id for the interview currently in progress, if any

  function showPage(id){
    PAGES.forEach(function(p){
      var el = document.getElementById('page-' + p);
      if(el) el.hidden = (p !== id);
    });
  }

  function updateActiveNav(hash){
    document.querySelectorAll('nav.links a[data-nav]').forEach(function(a){
      a.style.color = (a.getAttribute('data-nav') === hash) ? 'var(--text)' : '';
    });
  }

  async function abandonInProgressInterview(){
    if(currentInterviewId){
      try{ await CloudInterviews.abandon(currentInterviewId); }catch(e){}
      currentInterviewId = null;
    }
  }

  // Themed replacement for window.confirm(), which is silently blocked inside some embedded pages
  // (that made the Back arrow do nothing). Resolves true if the user confirms, false otherwise.
  function confirmLeave(message){
    return new Promise(function(resolve){
      var overlay = document.getElementById('confirm-overlay');
      var ok = document.getElementById('confirm-ok'), cancel = document.getElementById('confirm-cancel');
      document.getElementById('confirm-message').textContent = message;
      overlay.hidden = false;
      cancel.focus();
      function done(result){
        overlay.hidden = true;
        ok.removeEventListener('click', onOk); cancel.removeEventListener('click', onCancel);
        document.removeEventListener('keydown', onKey);
        resolve(result);
      }
      function onOk(){ done(true); }
      function onCancel(){ done(false); }
      function onKey(e){ if(e.key === 'Escape') done(false); }
      ok.addEventListener('click', onOk); cancel.addEventListener('click', onCancel);
      document.addEventListener('keydown', onKey);
    });
  }
  var LEAVE_MESSAGE = 'Are you sure you want to leave this interview? Your current progress may be lost.';

  /* ------- Back-navigation bookkeeping -------
     Every history entry the app creates is tagged with a position number
     (history.state.shIdx) and we remember which page sat at each position.
     That lets a Back arrow know where it would REALLY land, so it only uses
     the browser's history when that is a sensible page, and otherwise goes
     to a fixed fallback. Fallbacks use "replace" so they never leave a
     loop of pages behind in the browser history. */
  var navIdx = -1;            // position of the current entry
  var navTrail = {};          // position -> page hash
  var pendingReplace = false; // true while a replace-navigation is in flight

  function currentHash(){ return (location.hash || '#home').slice(1); }

  function trackNav(hash){
    var st = window.history.state;
    if(st && typeof st.shIdx === 'number'){
      navIdx = st.shIdx;                       // browser Back/Forward/reload: entry already tagged
    } else {
      navIdx = pendingReplace ? Math.max(navIdx, 0) : navIdx + 1;
      try{ window.history.replaceState({ shIdx: navIdx }, ''); }catch(e){}
    }
    pendingReplace = false;
    navTrail[navIdx] = hash;
  }

  // Go to a page. replace=true swaps the current history entry instead of adding one.
  function navigate(hash, replace){
    if(currentHash() === hash){ router(); return; }
    if(replace){ pendingReplace = true; location.replace('#' + hash); }
    else { location.hash = '#' + hash; }
  }

  // Back arrow logic: use real browser history if the previous in-app page is
  // acceptable; otherwise go to the fallback page (replacing, so no loops).
  //   avoid: pages we must never step back into   only: if given, the only pages allowed
  function smartBack(fallback, avoid, only){
    var prev = navIdx > 0 ? navTrail[navIdx - 1] : null;
    var ok = !!prev && prev !== currentHash() && prev !== 'signin' &&
             (!avoid || avoid.indexOf(prev) === -1) &&
             (!only || only.indexOf(prev) !== -1);
    if(ok){ window.history.back(); }
    else { navigate(fallback, true); }
  }

  function router(){
    var hash = (location.hash || '#home').slice(1);
    trackNav(hash);

    // Guard: leaving an in-progress interview (via any link, nav item, or the
    // browser's own Back button) asks for confirmation first.
    if(previousHash === 'session' && hash !== 'session' && !suppressLeaveConfirm &&
       typeof Interview !== 'undefined' && Interview.hasProgress && Interview.hasProgress()){
      // Stay on the interview for now, then ask. If the user confirms we continue to where they were going.
      var target = hash;
      navigate('session', true);
      confirmLeave(LEAVE_MESSAGE).then(function(ok){
        if(!ok) return;
        abandonInProgressInterview();
        suppressLeaveConfirm = true;
        TTS.stop();
        navigate(target, true);
      });
      return;
    }
    suppressLeaveConfirm = false;

    // Signed-in users have no reason to see the sign-in page.
    if(hash === 'signin' && Auth.isAuthenticated()){ navigate('dashboard', true); return; }

    // Guard: protected pages need a signed-in user .
    if(PROTECTED_PAGES.indexOf(hash) !== -1 && !Auth.isAuthenticated()){
      pendingRedirectHash = hash;
      showPage('signin');
      window.scrollTo(0, 0);
      renderSignin('Please sign in to continue.');
      updateActiveNav('signin');
      previousHash = 'signin';
      return;
    }

    if(ANCHORS.indexOf(hash) !== -1){
      showPage('marketing');
      requestAnimationFrame(function(){
        var el = document.getElementById(hash);
        if(el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else if(hash === 'home'){
      showPage('marketing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if(PAGES.indexOf(hash) !== -1){
      showPage(hash);
      window.scrollTo(0, 0);
      if(hash === 'dashboard') renderDashboard();
      if(hash === 'signin') renderSignin();
      if(hash === 'profile') renderProfile();
      if(hash === 'setup') renderSetup();
      if(hash === 'rounds') renderRounds();
      if(hash === 'history') renderHistory();
      if(hash === 'qbank') renderQbank();
    } else {
      showPage('marketing');
    }
    updateActiveNav(hash);
    previousHash = hash;
  }

  window.addEventListener('hashchange', router);

  // Sign In -> Home, Dashboard -> Home (fixed destinations, replace so Back never loops).
  document.getElementById('signin-back').addEventListener('click', function(){ navigate('home', true); });
  document.getElementById('dashboard-back').addEventListener('click', function(){ navigate('home', true); });

  document.getElementById('rounds-back').addEventListener('click', function(){
    smartBack('home', ['session', 'report']);
  });

  document.getElementById('setup-back').addEventListener('click', function(){
    // Entered choices (round, role, difficulty, language) live on the page, so
    // they are still there when the user comes back. No confirmation needed.
    smartBack('rounds', ['session', 'report']);
  });

  document.getElementById('session-back').addEventListener('click', function(){
    function leave(){
      suppressLeaveConfirm = true; // already confirmed; router shouldn't ask again
      TTS.stop();
      smartBack('setup', null, ['setup']);
    }
    if(Interview.hasProgress && Interview.hasProgress()){
      confirmLeave(LEAVE_MESSAGE).then(function(ok){
        if(!ok) return;
        abandonInProgressInterview();
        leave();
      });
    } else {
      leave();
    }
  });

  // Report -> Dashboard (never back into the finished interview).
  document.getElementById('report-back').addEventListener('click', function(){
    smartBack('dashboard', ['session', 'setup']);
  });

  document.getElementById('history-back').addEventListener('click', function(){
    smartBack('dashboard', ['session', 'report']);
  });

  /* ------- Question bank status (developer view) ------- */
  async function renderQbank(){
    var body = document.getElementById('qbank-body');
    var m = await QuestionBank.loadManifest();
    if(!m){ body.innerHTML = '<div class="config-banner">No question bank manifest was found next to this page (bank/manifest.json), so there are no counts to show.</div>'; return; }
    document.getElementById('qbank-min').textContent = m.min;
    var order = ['technical','hr','project','problem','mixed'];
    var heads = ['Technical','HR','Project Discussion','Problem-Solving','Mixed'];
    var html = '<div style="overflow-x:auto;"><table class="qbank-table"><thead><tr><th>Job role</th>';
    heads.forEach(function(h){ html += '<th>' + h + '</th>'; });
    html += '<th>Total valid</th><th>Duplicates removed</th><th>Status</th></tr></thead><tbody>';
    Object.keys(m.roles).forEach(function(k){
      var r = m.roles[k], dups = 0;
      html += '<tr><td>' + escapeHtml(r.role) + '</td>';
      order.forEach(function(t){
        var x = r.types[t]; dups += x.exactDuplicates + x.semanticDuplicates;
        html += '<td class="' + (x.reachedMin ? 'qb-ok' : 'qb-low') + '">' + x.valid + ' / ' + m.min + (x.reachedMin ? ' ✓' : '') + '</td>';
      });
      html += '<td>' + r.total + ' / ' + (m.min * 5) + '</td><td>' + dups + '</td><td>' + (r.complete ? 'Complete' : 'In progress') + '</td></tr>';
    });
    html += '</tbody></table></div><p class="field-hint" style="margin-top:14px;">Roles not listed have no stored bank yet and use live AI question generation. Built: ' + escapeHtml(new Date(m.generatedAt).toLocaleString()) + '.</p>';
    body.innerHTML = html;
  }
  document.getElementById('qbank-back').addEventListener('click', function(){ smartBack('home'); });

  /* ============================================================
     ERROR / BANNER HELPERS
  ============================================================ */
  function banner(el, message, type){
    if(!el) return;
    if(!message){ el.innerHTML = ''; return; }
    var cls = type === 'info' ? 'banner-info' : 'banner-error';
    el.innerHTML = '<div class="banner ' + cls + '">' + escapeHtml(message) + '</div>';
  }

  function configBanner(){
    return '<div class="config-banner">Practice results are saved on this device under your name.</div>';
  }

  /* ============================================================
     AUTH PAGES
  ============================================================ */
  /* ------- Sign-in page: name only ------- */
  function setBusy(btn, busy, label){
    if(!btn) return;
    if(busy){ btn.dataset.label = btn.dataset.label || btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>' + label; }
    else { btn.disabled = false; if(btn.dataset.label){ btn.innerHTML = btn.dataset.label; delete btn.dataset.label; } }
  }

  function renderSignin(message){
    var b = document.getElementById('signin-banner');
    banner(b, message || '', message ? 'info' : null);
    var inp = document.getElementById('signin-name');
    if(inp) inp.focus();
  }

  document.getElementById('name-form').addEventListener('submit', function(e){
    e.preventDefault();
    var b = document.getElementById('signin-banner');
    banner(b, '');
    try{
      Auth.signIn(document.getElementById('signin-name').value);
    }catch(err){
      banner(b, (err && err.message) || 'Please enter your name.');
      return;
    }
    document.getElementById('signin-name').value = '';
    var dest = pendingRedirectHash || 'dashboard';
    pendingRedirectHash = null;
    navigate(dest, true);   // replace the sign-in entry so Back doesn't return to it
  });

  /* ------- Profile page ------- */
  function renderProfile(){
    var u = Auth.user(); var p = Auth.profile() || {};
    if(!u) return;
    var meta = u.user_metadata || {};
    var name = p.full_name || meta.full_name || meta.name || '';
    var email = u.email || p.email || '';
    var avatarUrl = p.avatar_url || meta.avatar_url || meta.picture || '';
    var av = document.getElementById('profile-avatar');
    av.innerHTML = '';
    if(avatarUrl){
      var img = document.createElement('img');
      img.src = avatarUrl; img.alt = ''; img.referrerPolicy = 'no-referrer';
      img.onerror = function(){ av.textContent = (name || email || '?').charAt(0).toUpperCase(); };
      av.appendChild(img);
    } else { av.textContent = (name || email || '?').charAt(0).toUpperCase(); }
    document.getElementById('profile-name-display').textContent = name || 'No name added yet';
    var created = u.created_at || p.created_at;
    document.getElementById('profile-created-row').textContent = created
      ? new Date(created).toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' }) : '—';
    document.getElementById('profile-name-input').value = name;
    banner(document.getElementById('profile-banner'), '');
  }
  document.getElementById('profile-back').addEventListener('click', function(){ smartBack('dashboard', ['session', 'report']); });
  document.getElementById('profile-form').addEventListener('submit', async function(e){
    e.preventDefault();
    var pb = document.getElementById('profile-banner');
    var v = document.getElementById('profile-name-input').value.trim();
    if(!v){ banner(pb, 'Please enter a name.'); return; }
    var btn = document.getElementById('profile-save-btn');
    setBusy(btn, true, 'Saving…');
    try{ await Auth.updateName(v); renderProfile(); banner(pb, 'Name saved.', 'info'); }
    catch(err){ banner(pb, (err && err.message) || 'Could not save your name.'); }
    finally{ setBusy(btn, false); }
  });

  Auth.onChange(function(){ updateNavForAuth(); });

  /* ============================================================
     NAVBAR AUTH STATE
  ============================================================ */
  function updateNavForAuth(){
    var guest = document.getElementById('nav-guest-actions');
    var userBox = document.getElementById('nav-user-actions');
    if(Auth.isAuthenticated()){
      guest.style.display = 'none';
      userBox.hidden = false;
      var name = Auth.displayName();
      document.getElementById('user-menu-label').textContent = name || 'Account';
      document.getElementById('user-menu-name').textContent = name || 'Signed in';
    } else {
      guest.style.display = 'flex';
      userBox.hidden = true;
      document.getElementById('user-menu-panel').hidden = true;
    }
  }

  document.getElementById('user-menu-trigger').addEventListener('click', function(){
    var panel = document.getElementById('user-menu-panel');
    panel.hidden = !panel.hidden;
  });
  document.addEventListener('click', function(e){
    var menu = document.getElementById('nav-user-actions');
    if(menu && !menu.contains(e.target)){
      document.getElementById('user-menu-panel').hidden = true;
    }
  });
  document.getElementById('user-menu-profile').addEventListener('click', function(){
    document.getElementById('user-menu-panel').hidden = true;
    location.hash = '#profile';
  });
  document.getElementById('user-menu-logout').addEventListener('click', async function(){
    document.getElementById('user-menu-panel').hidden = true;
    await Auth.signOut();
    navigate('home', true);
  });

  /* ============================================================
     INTERVIEW SETUP
  ============================================================ */
  var resumeContext = '';
  var resumeToken = 0;       // bumped on every new file / Remove, so an old slow read is ignored
  var RESUME_HINT = 'PDF, DOC, DOCX or TXT — up to 5 MB.';

  // Remove button: forget the chosen resume completely (file, text and status message).
  function clearResume(){
    resumeToken++;
    resumeContext = '';
    document.getElementById('setup-resume').value = '';
    document.getElementById('resume-status').textContent = RESUME_HINT;
    document.getElementById('resume-remove').hidden = true;
  }
  document.getElementById('resume-remove').addEventListener('click', clearResume);

  // ---- Resume text extraction (PDF, DOCX, TXT). Libraries load only when needed, from /vendor. ----
  var loadedScripts = {};
  function loadScriptOnce(src){
    if(!loadedScripts[src]){
      loadedScripts[src] = new Promise(function(resolve, reject){
        var el = document.createElement('script');
        el.src = src; el.onload = resolve;
        el.onerror = function(){ delete loadedScripts[src]; reject(new Error('Could not load ' + src)); };
        document.head.appendChild(el);
      });
    }
    return loadedScripts[src];
  }

  async function extractResumeText(file){
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    if(ext === 'txt' || file.type === 'text/plain') return file.text();
    if(ext === 'pdf'){
      await loadScriptOnce('vendor/pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      var pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      var out = [];
      for(var n = 1; n <= Math.min(pdf.numPages, 10); n++){      // first 10 pages is plenty for a resume
        var page = await pdf.getPage(n);
        var content = await page.getTextContent();
        out.push(content.items.map(function(it){ return it.str; }).join(' '));
      }
      return out.join('\n');
    }
    if(ext === 'docx'){
      await loadScriptOnce('vendor/mammoth.browser.min.js');
      var res = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      return res.value;
    }
    throw { code: 'doc' };      // legacy .doc (binary Word) cannot be read in the browser
  }

  document.getElementById('setup-resume').addEventListener('change', function(e){
    var file = e.target.files[0];
    var status = document.getElementById('resume-status');
    var myToken = ++resumeToken;
    resumeContext = '';
    document.getElementById('resume-remove').hidden = true;
    if(!file) { status.textContent = RESUME_HINT; return; }

    var okTypes = ['application/pdf','application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'];
    var okExt = /\.(pdf|doc|docx|txt)$/i.test(file.name);
    if(!okExt && okTypes.indexOf(file.type) === -1){
      status.textContent = 'Unsupported file type. Please upload a PDF, DOC, DOCX or TXT file.';
      e.target.value = '';
      return;
    }
    if(file.size > 5 * 1024 * 1024){
      status.textContent = 'That file is over 5 MB. Please choose a smaller file.';
      e.target.value = '';
      return;
    }
    document.getElementById('resume-remove').hidden = false;
    status.textContent = 'Reading ' + file.name + '…';
    extractResumeText(file).then(function(text){
      if(myToken !== resumeToken) return;                 // removed or replaced while reading
      text = (text || '').replace(/\s+/g, ' ').trim();
      if(text.length < 20){
        status.textContent = 'Attached: ' + file.name + ' — no readable text found (is it a scanned image?). Continuing without it.';
        return;
      }
      resumeContext = text.slice(0, 4000);
      status.textContent = 'Attached: ' + file.name + ' — resume text read (' + Math.min(text.length, 4000) + ' characters used).';
    }).catch(function(err){
      if(myToken !== resumeToken) return;
      status.textContent = (err && err.code === 'doc')
        ? 'Old .doc files cannot be read. Please save it as .docx or PDF and upload again.'
        : 'Could not read ' + file.name + ' — continuing without it.';
    });
  });

  function getSetupValues(){
    function val(name){ var el = document.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : null; }
    return {
      role: selectedRole, roleCategory: selectedRoleCategory,
      type: selectedInterviewType, difficulty: val('difficulty'),
      language: val('language'), count: parseInt(val('count'), 10)
    };
  }

  document.getElementById('setup-start').addEventListener('click', async function(){
    var btn = this;
    var cfg = getSetupValues();
    var b = document.getElementById('setup-banner');
    banner(b, '');
    if(!cfg.type){
      banner(b, 'Please select an interview round before starting.');
      navigate('rounds', true);
      return;
    }
    if(!cfg.role || !cfg.difficulty || !cfg.language || !cfg.count){
      banner(b, 'Please select an option in every field before starting.');
      return;
    }
    var aiOk = await AI.isAvailable();
    if(!aiOk){
      banner(b, 'AI evaluation is currently unavailable. Please configure the AI service.');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Preparing your interview…';
    try{
      await Interview.start(cfg, resumeContext);
      try{ currentInterviewId = await CloudInterviews.createInterview(cfg); }
      catch(persistErr){ currentInterviewId = null; /* interview still runs; just won't be saved to history */ }
      location.hash = '#session';
    }catch(err){
      banner(b, (err && err.message) || 'Something went wrong starting the interview. Please try again.');
    }finally{
      btn.disabled = false;
      btn.textContent = 'Start Interview';
    }
  });

  /* ============================================================
     ROLE BLUEPRINTS — topic taxonomies & question-type weighting
     per role family. These drive an AI-generative question engine
     (not a hardcoded static bank) so coverage genuinely scales
     past 200+ questions per role without bloating the page.
  ============================================================ */
  var ROLE_BLUEPRINTS = {
    'software-generalist': {
      topics: ['Arrays & Strings','Hashing','Linked Lists','Stacks & Queues','Trees','Graphs','Heaps','Binary Search','Sorting Algorithms','Recursion & Backtracking','Dynamic Programming','Greedy Algorithms','Two Pointers / Sliding Window','Prefix Sums','Bit Manipulation','OOP & SOLID Principles','Design Patterns','Low-Level Design','SQL & Transactions','Indexes & Normalization','Query Optimization','Processes & Threads','Memory Management','Scheduling & Deadlocks','Concurrency & Synchronization','HTTP & REST','TCP/IP & DNS','Debugging Production Issues','Performance Problems','System Design: Scalability & Caching']
    },
    'backend': {
      topics: ['REST API Design','Authentication (JWT/OAuth/Sessions)','Authorization Models','SQL Databases','NoSQL Databases','Transactions & Isolation Levels','Indexing Strategies','Caching (Redis)','Concurrency & Multithreading','Message Queues / Brokers','Microservices vs Monoliths','Scalability & Load Balancing','Rate Limiting','Logging & Monitoring','Error Handling Strategy','API Security','Performance Tuning','Testing Backend Services','Deployment & CI/CD','Production Debugging','System Design']
    },
    'frontend': {
      topics: ['HTML Semantics','CSS Layout & Responsive Design','JavaScript Fundamentals','TypeScript','DOM & Browser Internals','Event Loop','Promises & Async/Await','Closures','Framework State Management','Component Architecture','Hooks / Lifecycle Methods','API Integration','Frontend Authentication','Rendering Performance','Caching Strategies','Accessibility (a11y)','Frontend Security (XSS/CSRF)','Frontend Testing','Debugging in the Browser','Frontend Architecture']
    },
    'fullstack': {
      topics: ['REST API Design','Authentication Flows','SQL & NoSQL Databases','Caching','Frontend State Management','Component Architecture','API Integration','Rendering Performance','Deployment Pipelines','System Design Across the Stack','Debugging Full-Stack Issues','Trade-offs Between Frontend and Backend','Scalability','Security Across the Stack','Testing Strategy']
    },
    'mobile': {
      topics: ['App Lifecycle Management','UI Rendering & Layout','Local Storage & Persistence','Networking on Mobile','Offline-First Design','Push Notifications','Background Tasks','Memory & Battery Optimization','Platform-Specific APIs','App Security','Performance Profiling','State Management','Testing on Devices','Release & App Store Process']
    },
    'data-analyst': {
      topics: ['SQL Joins & Subqueries','CTEs & Window Functions','Aggregations & Grouping','Query Optimization','Excel Pivot Tables & Lookups','Data Cleaning','Descriptive Statistics','Probability Basics','Exploratory Data Analysis','Data Visualization Choices','Dashboard Design','KPI Definition','Business Case Interpretation','A/B Testing Basics','Data Storytelling','Stakeholder Communication']
    },
    'data-scientist': {
      topics: ['Python for Data Science','NumPy & Pandas','SQL for Analysis','Statistics & Probability','Hypothesis Testing','A/B Test Design','Regression Models','Classification Models','Clustering','Feature Engineering','Feature Selection','Model Evaluation Metrics','Precision / Recall / F1 / ROC-AUC','Cross-Validation','Overfitting & Underfitting','Regularization','Data Leakage','Imbalanced Datasets','Model Deployment','ML System Design']
    },
    'ml-engineer': {
      topics: ['Model Training Pipelines','Feature Stores','Model Serving & Inference','MLOps & CI/CD for ML','Model Monitoring & Drift','Deep Learning Fundamentals','NLP Techniques','Computer Vision Techniques','Generative AI & Prompting','Distributed Training','Hyperparameter Tuning','Experiment Tracking','Scaling Inference','Data Versioning','Production ML Incidents']
    },
    'data-engineer': {
      topics: ['ETL / ELT Pipelines','Data Warehousing','Data Lakes','Distributed Processing (Spark)','Partitioning Strategies','Batch vs Streaming','Kafka & Messaging Systems','Data Quality Checks','Schema Evolution','Cloud Data Platforms','Pipeline Failure Handling','Monitoring & Observability','Scalability & Performance','SQL Optimization at Scale','Python for Data Engineering']
    },
    'devops-cloud': {
      topics: ['Linux Fundamentals','Git Workflows','CI/CD Pipeline Design','Docker & Containers','Kubernetes','Cloud Platforms (AWS/Azure/GCP)','Infrastructure as Code (Terraform)','Networking Fundamentals','Monitoring & Logging','Observability','Auto-scaling','Security in DevOps','Incident Response','High Availability Design','Disaster Recovery','Deployment Strategies']
    },
    'cybersecurity': {
      topics: ['Network Security Fundamentals','Authentication & Authorization','Encryption Concepts','Web Security (OWASP Top 10)','Common Vulnerabilities','Threat Detection','SIEM Tooling','SOC Operations','Incident Response Process','Cloud Security','Application Security','Secure Coding Practices','Penetration Testing Concepts','Digital Forensics Basics','Risk Assessment']
    },
    'database-systems': {
      topics: ['SQL Fundamentals','Database Design & Normalization','Indexing Strategies','Query Optimization','Transactions & ACID','Concurrency Control','Backup & Recovery','Replication','Database Scaling','Linux System Administration','Networking Fundamentals','Systems Monitoring']
    },
    'qa-testing': {
      topics: ['Manual Testing Fundamentals','Test Case Design','Automation Frameworks','API Testing','Performance Testing','Regression Testing Strategy','Bug Reporting & Triage','CI Integration for Tests','Test Strategy & Planning','Debugging Failing Tests','Exploratory Testing','Quality Metrics']
    },
    'architecture': {
      topics: ['System Design Fundamentals','Scalability Patterns','Microservices Architecture','Trade-off Analysis','Enterprise Architecture Patterns','Data Architecture','Security Architecture','Cloud Architecture','Architecture Decision Records','Non-Functional Requirements','Legacy System Modernization']
    },
    'product-business': {
      topics: ['Requirements Gathering','Stakeholder Management','Business Case Analysis','Data-Driven Decision Making','Technical Communication','Prioritization Frameworks','Process Improvement','Metrics & KPI Definition','Cross-Functional Collaboration']
    },
    'research': {
      topics: ['Research Methodology','Experiment Design','Literature Review','Statistical Analysis','Model / Algorithm Design','Reproducibility','Publication & Peer Review','Applied Research Trade-offs']
    },
    'emerging-tech': {
      topics: ['Blockchain Fundamentals','Smart Contract Design','IoT Architecture','Embedded Systems Constraints','Real-Time Systems','Robotics Control Systems','Game Engine Architecture','AR/VR Rendering','Firmware Development']
    }
  };

  function getRoleFamily(role){
    var r = (role || '').toLowerCase();
    if(/data scientist|machine learning researcher|ai research/.test(r)) return 'data-scientist';
    if(/machine learning|ai engineer|generative ai|nlp engineer|computer vision|deep learning|mlops/.test(r)) return 'ml-engineer';
    if(/data engineer|big data/.test(r)) return 'data-engineer';
    if(/data analyst|business intelligence|bi developer|bi analyst|analytics engineer/.test(r)) return 'data-analyst';
    if(/devops|site reliability|\bsre\b|platform engineer|infrastructure engineer|cloud architect|kubernetes|aws cloud|azure cloud|google cloud|cloud engineer|cloud developer|release engineer|build engineer/.test(r)) return 'devops-cloud';
    if(/security|penetration|ethical hacker|soc analyst|forensics|incident response|vulnerability/.test(r)) return 'cybersecurity';
    if(/database|\bdba\b|sql developer|systems administrator|systems engineer|network engineer|network administrator|noc engineer|linux administrator|unix administrator/.test(r)) return 'database-systems';
    if(/\bqa\b|quality assurance|test engineer|tester|sdet|automation test/.test(r)) return 'qa-testing';
    if(/architect/.test(r)) return 'architecture';
    if(/business analyst|product analyst|product manager|consultant|systems analyst|it analyst/.test(r)) return 'product-business';
    if(/research/.test(r)) return 'research';
    if(/blockchain|web3|smart contract|\biot\b|embedded|robotics|game developer|ar\/vr|firmware/.test(r)) return 'emerging-tech';
    if(/full stack/.test(r)) return 'fullstack';
    if(/mobile|android|ios developer|react native/.test(r)) return 'mobile';
    if(/frontend|react developer|angular developer|vue\.js developer|web developer/.test(r)) return 'frontend';
    if(/backend/.test(r)) return 'backend';
    return 'software-generalist';
  }

  function getRoleBlueprint(role){
    return ROLE_BLUEPRINTS[getRoleFamily(role)] || ROLE_BLUEPRINTS['software-generalist'];
  }

  // Category slot cycle for technical-style stages, generalizing the
  // "fundamentals -> DSA -> role tech -> practical -> debugging -> ... -> final challenge" spread.
  var TECHNICAL_SLOT_TEMPLATE = ['Fundamentals', 'Problem Solving / Reasoning', 'Role-Specific Technology', 'Practical Engineering', 'Debugging', 'Database / System Concept', 'Scenario', 'Advanced Role-Specific Problem', 'Resume / Project', 'Final Challenging Question'];

  function pickSlotCategory(slotIndex, totalSlots){
    if(totalSlots <= 1) return TECHNICAL_SLOT_TEMPLATE[0];
    var ratio = slotIndex / (totalSlots - 1);
    var idx = Math.round(ratio * (TECHNICAL_SLOT_TEMPLATE.length - 1));
    return TECHNICAL_SLOT_TEMPLATE[idx];
  }

  function pickTopic(blueprint, usedTopics){
    if(!blueprint || !blueprint.topics || !blueprint.topics.length) return null;
    var topics = blueprint.topics.slice();
    for(var i = topics.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = topics[i]; topics[i] = topics[j]; topics[j] = tmp;
    }
    var least = topics[0], leastCount = usedTopics[topics[0]] || 0;
    topics.forEach(function(t){
      var c = usedTopics[t] || 0;
      if(c < leastCount){ leastCount = c; least = t; }
    });
    return least;
  }

  // Lightweight duplicate detection: exact match after normalization, plus a
  // Jaccard-similarity check over significant words to catch rephrasings
  // ("What is database indexing?" vs "Explain what an index does").
  var STOPWORDS = {the:1,a:1,an:1,is:1,are:1,was:1,were:1,of:1,to:1,and:1,in:1,for:1,on:1,with:1,you:1,your:1,how:1,what:1,explain:1,describe:1,would:1,do:1,does:1,it:1,this:1,that:1,can:1,could:1,tell:1,me:1,about:1};
  function stemWord(w){
    if(w.length > 5){
      if(w.slice(-3) === 'ing') return w.slice(0, -3);
      if(w.slice(-3) === 'ies') return w.slice(0, -3) + 'y';
      if(w.slice(-2) === 'es') return w.slice(0, -2);
      if(w.slice(-2) === 'ed') return w.slice(0, -2);
      if(w.slice(-1) === 's' && w.slice(-2) !== 'ss') return w.slice(0, -1);
    }
    return w;
  }
  function normalizeForCompare(text){
    return String(text).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function(w){ return w && !STOPWORDS[w]; }).map(stemWord);
  }
  function jaccardSimilarity(aWords, bWords){
    var setA = {}; aWords.forEach(function(w){ setA[w] = 1; });
    var setB = {}; bWords.forEach(function(w){ setB[w] = 1; });
    var union = {}; aWords.concat(bWords).forEach(function(w){ union[w] = 1; });
    var inter = 0;
    Object.keys(setA).forEach(function(w){ if(setB[w]) inter++; });
    return inter / (Object.keys(union).length || 1);
  }
  function isDuplicateQuestion(candidateText, usedNormalizedTexts){
    var candWords = normalizeForCompare(candidateText);
    var candNorm = candWords.join(' ');
    for(var i = 0; i < usedNormalizedTexts.length; i++){
      if(usedNormalizedTexts[i] === candNorm) return true;
      var usedWords = usedNormalizedTexts[i].split(' ');
      if(jaccardSimilarity(candWords, usedWords) >= 0.5) return true;
    }
    return false;
  }
  function looksLikeTrivialDefinition(text){
    var t = String(text).trim();
    return /^what\s+is\b/i.test(t) || /^define\b/i.test(t) || /^what\s+are\b/i.test(t) || /^explain\s+what\b.*\bmeans\b/i.test(t);
  }

  var QUESTION_TYPES_LIST = 'Conceptual, Practical, Coding, Debugging, Problem Solving, Scenario, Architecture, System Design, Low-Level Design, Optimization, Security, Trade-off, Production Incident, Project Discussion, Resume-Based, Case Study, Data Interpretation, Algorithmic Reasoning';

  /* ============================================================
     INTERVIEW ENGINE
  ============================================================ */
  var Interview = (function(){
    var state = null;

    function resetState(cfg, resume){
      state = {
        config: cfg,
        resumeContext: resume || '',
        stagePlan: buildStagePlan(cfg.type, cfg.count), // stage name per question index
        roleBlueprint: getRoleBlueprint(cfg.role),
        effectiveDifficulty: cfg.difficulty === 'Adaptive' ? 'Medium' : cfg.difficulty,
        usedQuestionTexts: [],   // normalized text, for exact + semantic dedupe
        usedTopics: {},          // topic -> times used, for coverage balancing
        questions: [],           // { text, transition, stage, category, topic, questionType, difficulty, expectedConcepts, evaluationCriteria, followUpEnabled, sourcePattern, id }
        currentIndex: 0,
        answers: [],            // string per index, '' if unanswered
        evaluations: [],        // parsed evaluation object per index, or null
        wasSpoken: [],          // true per index if that answer used voice-to-text at least once
        startedAt: new Date().toISOString(),
        ended: false
      };
    }

    function historyText(){
      var lines = [];
      for(var i = 0; i < state.currentIndex; i++){
        if(state.answers[i]){
          lines.push('[' + state.questions[i].stage + ' / ' + state.questions[i].topic + '] Q: ' + state.questions[i].text);
          lines.push('A: ' + state.answers[i]);
        }
      }
      return lines.join('\n');
    }

    function pushQuestion(q){
      state.questions.push({
        text: q.question, transition: q.transition, stage: q.stage, category: q.category, topic: q.topic,
        questionType: q.questionType, difficulty: q.difficulty, expectedConcepts: q.expectedConcepts,
        evaluationCriteria: q.evaluationCriteria, followUpEnabled: q.followUpEnabled,
        sourcePattern: q.sourcePattern, id: q.id,
        referenceAnswer: q.referenceAnswer || '', bankId: q.bankId || ''
      });
    }

    function buildQuestionPrompt(cfg, stage, isStageTransition, idx, history, slotCategory, slotTopic, rejectedTexts){
      var isTechnicalish = slotCategory !== null;
      var topicLine = slotTopic ? ('Focus this question specifically on the topic "' + slotTopic + '" (category: ' + slotCategory + ').\n') : '';
      var avoidList = state.questions.map(function(q){ return '- ' + q.text; })
        .concat(rejectedTexts.map(function(t){ return '- ' + t + ' (rejected: too similar to a previous question)'; }));
      var avoidLine = avoidList.length
        ? ('Questions already covered in this interview — do NOT repeat these or ask a semantically equivalent rephrasing ' +
           'of any of them:\n' + avoidList.join('\n') + '\n\n')
        : '';
      var trivialWarning = isTechnicalish
        ? 'Do NOT ask a bare textbook definition question like "What is X?" or "Define Y." Ask a practical, scenario, ' +
          'debugging, reasoning, or trade-off question instead.\n'
        : '';

      return (
        'You are a real human interviewer conducting a natural, realistic ' + cfg.type + ' interview for a candidate ' +
        'applying for "' + cfg.role + '" (a role in the ' + cfg.roleCategory + ' domain), at ' + state.effectiveDifficulty +
        ' difficulty, in ' + cfg.language + ' language. Speak like an interviewer, not a quiz app.\n' +
        (state.resumeContext ? ('Candidate resume excerpt:\n' + state.resumeContext + '\n\n') : '') +
        'Current interview stage: ' + stage + '.\n' +
        stageGuidance(stage, cfg) + '\n' +
        (isProjectStage(stage) ? '' :
          'IMPORTANT: Do NOT ask about the candidate\'s own projects, what they built, or the projects/apps they made with any ' +
          'technology. That topic is covered by a single separate question. Ask about something genuinely different: a concept, ' +
          'skill, decision, problem or situation for a ' + cfg.role + '.\n') +
        topicLine + trivialWarning + '\n' +
        (history ? ('Interview so far:\n' + history + '\n\n') : '') +
        avoidLine +
        (idx === 0
          ? 'This is the FIRST question of the ENTIRE interview. Put a warm greeting plus the introduction question ' +
            'together as ONE natural message in the "question" field (e.g. "Hi, welcome to your interview. I\'ll be ' +
            'conducting your interview today. Let\'s start with a brief introduction — could you tell me about yourself ' +
            'and your technical background?"). Leave "transition" as an empty string.'
          : (isStageTransition
              ? 'This is the first question of a NEW stage. In the "transition" field, write ONE short, natural sentence ' +
                'an interviewer would say to bridge from the candidate\'s last answer into this new stage (e.g. "Thanks, ' +
                'that\'s helpful. Now I\'d like to understand more about the project you worked on."). Put the actual next ' +
                'question in the "question" field, separately.'
              : 'We are continuing the same stage as the previous question, so leave "transition" as an empty string and ' +
                'put only the next question in the "question" field. The new question must be different from all ' +
                'previous questions and must take the candidate\'s previous answers into account.')) +
        '\nRespond ONLY with JSON in exactly this shape and nothing else:\n' +
        '{"transition": "...", "question": "...", "category": "short category label", ' +
        '"questionType": "one of: ' + QUESTION_TYPES_LIST + '", ' +
        '"expectedConcepts": ["...", "..."], "evaluationCriteria": ["...", "..."], ' +
        '"followUpEnabled": true, ' +
        '"sourcePattern": "short label describing the style this is inspired by, e.g. \'DSA pattern\', \'System design pattern\', \'Behavioral pattern\', \'Original interview-style question\' — never a real copyrighted source"}'
      );
    }

    function isProjectBankQuestion(q){
      return q.format === 'Project Discussion' ||
             /\b(your|the candidate's) (own )?(project|application|app|codebase|portfolio)\b|\bproject you\b|\byou (built|developed|worked on)\b/i.test(q.question);
    }

    async function tryBankQuestion(cfg, stage, idx){
      try{
        var list = await QuestionBank.ensure(cfg.role, cfg.type);
        if(!list) return null;
        state.bankIds = state.bankIds || {};
        // Project-style bank questions only fill the single project slot; every other slot must avoid them.
        var wantProject = isProjectStage(stage);
        var filtered = list.filter(function(q){ return isProjectBankQuestion(q) === wantProject; });
        if(!filtered.length) return null;
        var bq = QuestionBank.pick(filtered, { difficulty: state.effectiveDifficulty, usedTopics: state.usedTopics, sessionIds: state.bankIds });
        if(!bq) return null;
        state.bankIds[bq.id] = true;
        QuestionBank.markAsked(bq.id);
        state.usedQuestionTexts.push(normalizeForCompare(bq.question).join(' '));
        state.usedTopics[bq.topic] = (state.usedTopics[bq.topic] || 0) + 1;
        return {
          question: bq.question, transition: '', stage: stage, category: bq.category, topic: bq.topic,
          questionType: bq.format, difficulty: state.effectiveDifficulty,
          expectedConcepts: bq.expectedConcepts, evaluationCriteria: bq.evaluationCriteria,
          followUpEnabled: bq.followUp !== false, sourcePattern: 'Question bank',
          referenceAnswer: bq.reference, bankId: bq.id, id: bq.id
        };
      }catch(e){ return null; }
    }

    async function generateQuestion(){
      var cfg = state.config;
      var idx = state.currentIndex;
      var stage = state.stagePlan[idx];
      var prevStage = idx > 0 ? state.stagePlan[idx - 1] : null;
      var isStageTransition = idx > 0 && stage !== prevStage;
      var history = historyText();

      // Stored question bank first (when one exists for this role + interview type and this is a
      // stage). Any problem loading it simply falls through to live AI generation below.
      // Technical interviews use the bank only in their Technical stage. The other four interview types
      // use it for every stage after the opening ones (Introduction / Background).
      // Project Discussion interviews use it only for their single project question; other stages are AI-written.
      var bankStage = cfg.type === 'Technical' ? (stage === 'Technical') :
                      cfg.type === 'Project Discussion' ? (stage === 'Project Overview') :
                      !/^(Introduction|Background|Skills & Background)$/.test(stage);
      if(bankStage){
        var banked = await tryBankQuestion(cfg, stage, idx);
        if(banked) return banked;
      }

      var isTechnicalish = /Technical|Problem Solving/i.test(stage);
      var slotCategory = null, slotTopic = null;
      if(isTechnicalish){
        var sameStageSoFar = state.questions.filter(function(q){ return q.stage === stage; }).length;
        var totalForStage = state.stagePlan.filter(function(s){ return s === stage; }).length;
        slotCategory = pickSlotCategory(sameStageSoFar, totalForStage);
        slotTopic = pickTopic(state.roleBlueprint, state.usedTopics);
      }

      var rejectedTexts = [];
      var data = null;
      var attempt = 0;
      var maxAttempts = 3;
      var accepted = false;

      while(attempt < maxAttempts && !accepted){
        attempt++;
        var prompt = buildQuestionPrompt(cfg, stage, isStageTransition, idx, history, slotCategory, slotTopic, rejectedTexts);
        data = await AI.askJson(prompt);
        if(!data || typeof data.question !== 'string' || !data.question.trim()){
          continue;
        }
        var qText = data.question.trim();
        var dup = isDuplicateQuestion(qText, state.usedQuestionTexts);
        var trivial = isTechnicalish && looksLikeTrivialDefinition(qText);
        if(dup || trivial){
          rejectedTexts.push(qText);
          continue;
        }
        accepted = true;
      }

      if(!data || typeof data.question !== 'string' || !data.question.trim()){
        throw { message: 'The AI did not return a usable question. Please try again.' };
      }

      var finalText = data.question.trim();
      var topic = slotTopic || data.category || stage;
      state.usedQuestionTexts.push(normalizeForCompare(finalText).join(' '));
      state.usedTopics[topic] = (state.usedTopics[topic] || 0) + 1;

      return {
        question: finalText,
        transition: (typeof data.transition === 'string' ? data.transition.trim() : ''),
        stage: stage,
        category: slotCategory || data.category || stage,
        topic: topic,
        questionType: data.questionType || 'Conceptual',
        difficulty: state.effectiveDifficulty,
        expectedConcepts: Array.isArray(data.expectedConcepts) ? data.expectedConcepts : [],
        evaluationCriteria: Array.isArray(data.evaluationCriteria) ? data.evaluationCriteria : [],
        followUpEnabled: data.followUpEnabled !== false,
        sourcePattern: data.sourcePattern || 'Original interview-style question',
        id: 'q_' + Date.now() + '_' + idx
      };
    }

    async function start(cfg, resume){
      resetState(cfg, resume);
      var q = await generateQuestion();
      pushQuestion(q);
    }

    function current(){ return state; }

    async function submitAnswer(text){
      var idx = state.currentIndex;
      state.answers[idx] = text;
      var cfg = state.config;
      var q = state.questions[idx];
      var spoken = !!(state.wasSpoken && state.wasSpoken[idx]);
      var criteriaLine = (q.evaluationCriteria && q.evaluationCriteria.length)
        ? ('Judge the answer specifically against these criteria: ' + q.evaluationCriteria.join('; ') + '.\n')
        : '';
      if(q.referenceAnswer){ criteriaLine += 'A reference answer for this question (use it as a guide, not as the only acceptable wording): ' + q.referenceAnswer + '\n'; }
      var englishSection = spoken
        ? ('This answer was captured via voice-to-text (the candidate SPOKE this answer). Also evaluate it for spoken ' +
           'English & interview communication — grammar, sentence construction, vocabulary, clarity, fluency, coherence, ' +
           'filler words, and professional communication. NEVER judge or penalize accent, and do not treat natural ' +
           'spoken-language phrasing as an error unless it hurts clarity, professionalism, grammar, or meaning. Include ' +
           'the "englishScore", "englishFeedback", and "improvedEnglishAnswer" fields below, fully filled in.\n')
        : ('This answer was typed by the candidate (not spoken), so set "englishScore" to null, "englishFeedback" to ' +
           'null, and "improvedEnglishAnswer" to an empty string.\n');
      var prompt =
        'You are an expert interview evaluator hiring for the specific role of "' + cfg.role + '" (' + cfg.roleCategory +
        ' domain), ' + cfg.type + ' interview, ' + q.difficulty + ' difficulty, evaluated in ' + cfg.language + '.\n' +
        'This question was asked during the "' + q.stage + '" stage, topic "' + q.topic + '" (' + q.questionType + ' style) ' +
        '— judge the answer appropriately for that stage (e.g. an introduction or background answer should be judged on ' +
        'clarity and relevance, not technical depth; a technical or project-deep-dive answer should be judged on real ' +
        'technical merit for a ' + cfg.role + ').\n' + criteriaLine + englishSection +
        'Question: ' + q.text + '\n' +
        'Candidate answer: ' + text + '\n\n' +
        'Evaluate honestly and constructively. Respond ONLY with a JSON object exactly like this shape:\n' +
        '{"score": 0-100 integer, "correctness": "short label", ' +
        '"technical": 0-100 integer, "problemSolving": 0-100 integer, "communication": 0-100 integer, ' +
        '"confidence": 0-100 integer, "answerQuality": 0-100 integer, ' +
        '"goodPoints": "1-2 sentences", "improvements": "1-2 sentences", ' +
        '"correctAnswer": "concise ideal answer or key points, specific to this role", ' +
        '"betterAnswer": "a stronger phrasing of the answer", ' +
        '"tip": "one practical interview tip for this specific role", ' +
        '"expectedConcepts": "2-4 short comma-separated concept names this role should master, relevant to this question (e.g. \'hooks, virtual DOM, state management\')", ' +
        '"followUpQuestion": "a natural follow-up question that digs into a specific detail from THIS answer, or empty string if none fits", ' +
        '"englishScore": 0-100 integer or null, ' +
        '"englishFeedback": {"grammar": "...", "clarity": "...", "vocabulary": "...", "fluency": "...", "coherence": "...", ' +
        '"fillerWords": [{"word": "...", "count": 0}], "communicationFeedback": "..."} or null, ' +
        '"improvedEnglishAnswer": "a natural, improved version of the spoken answer, or empty string"}';

      var evaln = await AI.askJson(prompt);
      if(!evaln || typeof evaln.score !== 'number'){
        throw { message: 'The AI did not return a usable evaluation. Please try again.' };
      }
      state.evaluations[idx] = evaln;

      // Adaptive difficulty ladder: strong answers climb, weak answers step back
      // down before climbing again; average answers hold steady.
      if(state.config.difficulty === 'Adaptive'){
        var order = ['Easy', 'Medium', 'Hard'];
        var curIdx = order.indexOf(state.effectiveDifficulty);
        if(evaln.score >= 75 && curIdx < order.length - 1) state.effectiveDifficulty = order[curIdx + 1];
        else if(evaln.score < 50 && curIdx > 0) state.effectiveDifficulty = order[curIdx - 1];
      }

      return evaln;
    }

    function clearCurrentAnswer(){
      var idx = state.currentIndex;
      state.answers[idx] = undefined;
      state.evaluations[idx] = null;
      if(state.wasSpoken) state.wasSpoken[idx] = false;
    }

    async function nextQuestion(){
      var idx = state.currentIndex;
      var evaln = state.evaluations[idx];
      var srcQ = state.questions[idx];
      var stage = srcQ.stage;
      var wantsFollowUp = evaln && evaln.followUpQuestion && evaln.followUpQuestion.trim() && srcQ.followUpEnabled !== false;

      state.currentIndex++;

      if(wantsFollowUp){
        var fuText = evaln.followUpQuestion.trim();
        if(!isDuplicateQuestion(fuText, state.usedQuestionTexts)){
          // A same-answer follow-up stays within the current question's stage rather than
          // advancing the stage plan, so the interview doesn't skip ahead unnaturally.
          state.stagePlan[state.currentIndex] = stage;
          state.usedQuestionTexts.push(normalizeForCompare(fuText).join(' '));
          state.usedTopics[srcQ.topic] = (state.usedTopics[srcQ.topic] || 0) + 1;
          state.questions.push({
            text: fuText, transition: pickFollowUpLeadIn(idx), stage: stage,
            category: srcQ.category, topic: srcQ.topic, questionType: 'Follow-up',
            difficulty: state.effectiveDifficulty,
            expectedConcepts: evaln.expectedConcepts ? [evaln.expectedConcepts] : [],
            evaluationCriteria: srcQ.evaluationCriteria || [], followUpEnabled: true,
            sourcePattern: 'Dynamic follow-up', id: 'q_' + Date.now() + '_' + state.currentIndex
          });
          return state.questions[state.currentIndex].text;
        }
        // The suggested follow-up turned out to duplicate something already asked — fall through to a fresh question.
      }

      var q = await generateQuestion();
      pushQuestion(q);
      return q.question;
    }

    function isLast(){ return state.currentIndex >= state.config.count - 1; }

    function end(){ state.ended = true; }

    function hasProgress(){
      if(!state || state.ended) return false;
      if(state.currentIndex > 0) return true;
      var ta = document.getElementById('session-answer');
      if(ta && ta.value && ta.value.trim()) return true;
      return (state.answers || []).some(function(a){ return a && a.trim && a.trim().length; });
    }

    function buildReport(){
      var cfg = state.config;
      var answered = [];
      var spokenAnswered = [];
      for(var i = 0; i < state.questions.length; i++){
        if(state.evaluations[i]){
          answered.push(state.evaluations[i]);
          if(state.wasSpoken && state.wasSpoken[i]) spokenAnswered.push(state.evaluations[i]);
        }
      }
      function avg(field){
        if(!answered.length) return null;
        var sum = answered.reduce(function(s, e){ return s + (typeof e[field] === 'number' ? e[field] : e.score); }, 0);
        return Math.round(sum / answered.length);
      }
      var strengths = answered.map(function(e){ return e.goodPoints; }).filter(Boolean).slice(0, 3);
      var weaknesses = answered.map(function(e){ return e.improvements; }).filter(Boolean).slice(0, 3);
      var tips = answered.map(function(e){ return e.tip; }).filter(Boolean).slice(0, 3);

      var conceptSet = [];
      answered.forEach(function(e){
        if(!e.expectedConcepts) return;
        e.expectedConcepts.split(',').forEach(function(c){
          c = c.trim();
          if(c && conceptSet.indexOf(c) === -1) conceptSet.push(c);
        });
      });

      // Speaking-practice aggregation — only meaningful when at least one answer was actually spoken.
      var englishScore = null;
      var fillerCounts = {};
      var englishNotes = [];
      if(spokenAnswered.length){
        var scores = spokenAnswered.map(function(e){ return e.englishScore; }).filter(function(v){ return typeof v === 'number'; });
        if(scores.length) englishScore = Math.round(scores.reduce(function(a, b){ return a + b; }, 0) / scores.length);
        spokenAnswered.forEach(function(e){
          if(!e.englishFeedback) return;
          if(Array.isArray(e.englishFeedback.fillerWords)){
            e.englishFeedback.fillerWords.forEach(function(f){
              var w = ((f && f.word) || '').toLowerCase().trim();
              if(!w) return;
              fillerCounts[w] = (fillerCounts[w] || 0) + ((f && f.count) || 1);
            });
          }
          if(e.englishFeedback.communicationFeedback) englishNotes.push(e.englishFeedback.communicationFeedback);
        });
      }
      var fillerWordSummary = Object.keys(fillerCounts)
        .map(function(w){ return { word: w, count: fillerCounts[w] }; })
        .sort(function(a, b){ return b.count - a.count; })
        .slice(0, 5);

      return {
        role: cfg.role, roleCategory: cfg.roleCategory, type: cfg.type, difficulty: cfg.difficulty, language: cfg.language,
        totalQuestions: cfg.count,
        completedQuestions: answered.length,
        overallScore: avg('score'),
        technical: avg('technical'),
        problemSolving: avg('problemSolving'),
        communication: avg('communication'),
        confidence: avg('confidence'),
        answerQuality: avg('answerQuality'),
        strengths: strengths,
        weaknesses: weaknesses,
        recommendedTopics: conceptSet.slice(0, 6),
        improvementPlan: tips,
        hadSpokenAnswers: spokenAnswered.length > 0,
        englishScore: englishScore,
        fillerWordSummary: fillerWordSummary,
        englishImprovementAreas: englishNotes.slice(0, 3),
        completedAt: new Date().toISOString()
      };
    }

    return {
      start: start, current: current, submitAnswer: submitAnswer,
      clearCurrentAnswer: clearCurrentAnswer, nextQuestion: nextQuestion,
      isLast: isLast, end: end, buildReport: buildReport, hasProgress: hasProgress
    };
  })();

  /* ============================================================
     SESSION PAGE RENDERING
  ============================================================ */

  function renderSession(){
    var st = Interview.current();
    if(!st) { navigate('setup', true); return; }
    // A finished interview can't be re-entered (e.g. via browser Back) — go to the dashboard.
    if(st.ended){ navigate('dashboard', true); return; }
    var cfg = st.config;
    document.getElementById('session-title').textContent = cfg.role + ' — ' + (INTERVIEW_TYPE_LABELS[cfg.type] || cfg.type);
    document.getElementById('session-role-label').textContent = cfg.difficulty + ' · ' + cfg.language;
    document.getElementById('session-progress-label').textContent =
      'Question ' + (st.currentIndex + 1) + ' of ' + cfg.count + ' · ' + st.questions[st.currentIndex].stage;
    document.getElementById('session-progress-fill').style.width =
      Math.round(((st.currentIndex) / cfg.count) * 100) + '%';
    (function(){
      var q = st.questions[st.currentIndex];
      var html = '';
      if(q.transition){
        html += '<span style="display:block; color:var(--text-dim); font-weight:500; font-size:0.82em; margin-bottom:8px;">' + escapeHtml(q.transition) + '</span>';
      }
      html += escapeHtml(q.text);
      document.getElementById('session-question').innerHTML = html;
    })();
    document.getElementById('session-answer').value = st.answers[st.currentIndex] || '';
    document.getElementById('session-answer-block').hidden = false;
    document.getElementById('session-eval').hidden = true;
    document.getElementById('session-eval').innerHTML = '';
    banner(document.getElementById('session-banner'), '');
    document.getElementById('session-submit').disabled = false;
    document.getElementById('session-submit').textContent = 'Submit Answer';

    // Speak every new question (fresh or follow-up), with a graceful fallback if TTS is unavailable
    speakCurrentQuestion(st);
  }

  document.getElementById('session-submit').addEventListener('click', async function(){
    var text = document.getElementById('session-answer').value.trim();
    var b = document.getElementById('session-banner');
    banner(b, '');
    if(!text){
      banner(b, 'Please provide an answer before submitting.');
      return;
    }
    var btn = this;
    btn.disabled = true;
    btn.textContent = 'Evaluating…';
    TTS.stop();
    setInterviewerState('processing', 'Evaluating your answer…');
    try{
      var st = Interview.current();
      var idx = st.currentIndex;
      var q = st.questions[idx];
      var evaln = await Interview.submitAnswer(text);
      setInterviewerState('ready');
      if(currentInterviewId){
        var mode = (st.wasSpoken && st.wasSpoken[idx]) ? 'spoken' : 'typed';
        CloudInterviews.saveAnswer(currentInterviewId, q, text, mode, evaln, idx + 1); // best-effort, never blocks
      }
      renderEvaluation(evaln);
    }catch(err){
      setInterviewerState('aiListening');
      banner(b, (err && err.message) || 'AI evaluation is currently unavailable. Please configure the AI service.');
    }finally{
      btn.disabled = false;
      btn.textContent = 'Submit Answer';
    }
  });

  function renderEvaluation(evaln){
    var st = Interview.current();
    var isLast = Interview.isLast();
    var box = document.getElementById('session-eval');
    box.hidden = false;
    document.getElementById('session-progress-fill').style.width =
      Math.round(((st.currentIndex + 1) / st.config.count) * 100) + '%';

    box.innerHTML =
      '<div class="eval-score-row"><span class="eval-score">' + evaln.score + '%</span>' +
      '<span class="eval-tag">' + escapeHtml(evaln.correctness || 'Evaluated') + '</span></div>' +
      evalBlock('What went well', evaln.goodPoints) +
      evalBlock('What to improve', evaln.improvements) +
      evalBlock('A strong answer would include', evaln.correctAnswer) +
      evalBlock('Better phrasing', evaln.betterAnswer) +
      evalBlock('Interview tip', evaln.tip) +
      englishFeedbackBlock(evaln) +
      '<div class="answer-actions">' +
        '<button class="btn btn-ghost" type="button" id="btn-try-again">Try Again</button>' +
        '<button class="btn btn-primary" type="button" id="btn-next-question">' +
          (isLast ? 'Finish &amp; View Report' : 'Next Question') +
        '</button>' +
        '<button class="btn btn-ghost" type="button" id="btn-end-interview-2">End Interview</button>' +
      '</div>';

    document.getElementById('session-answer-block').hidden = true;

    document.getElementById('btn-try-again').addEventListener('click', function(){
      Interview.clearCurrentAnswer();
      renderSession();
    });
    document.getElementById('btn-next-question').addEventListener('click', async function(){
      var b = document.getElementById('session-banner');
      this.disabled = true;
      if(isLast){
        finishInterview();
        return;
      }
      setInterviewerState('processing', 'Preparing next question…');
      try{
        await Interview.nextQuestion();
        renderSession();
      }catch(err){
        setInterviewerState('ready');
        banner(b, (err && err.message) || 'Could not load the next question. Please try again.');
        this.disabled = false;
      }
    });
    document.getElementById('btn-end-interview-2').addEventListener('click', finishInterview);
  }

  function englishFeedbackBlock(evaln){
    if(typeof evaln.englishScore !== 'number' || !evaln.englishFeedback) return '';
    var ef = evaln.englishFeedback;
    var fillers = '';
    if(Array.isArray(ef.fillerWords) && ef.fillerWords.length){
      fillers = '<ul class="list-plain">' + ef.fillerWords.map(function(f){
        var word = (f && f.word) ? f.word : String(f);
        var count = (f && f.count) ? (' — ' + f.count + ' time' + (f.count === 1 ? '' : 's')) : '';
        return '<li>' + escapeHtml(word) + escapeHtml(count) + '</li>';
      }).join('') + '</ul>';
    }
    return (
      '<div class="eval-block" style="margin-top:20px; padding-top:18px; border-top:1px dashed rgba(245,247,250,0.12);">' +
        '<h4>English &amp; Communication — AI Communication Practice Score: ' + evaln.englishScore + '/100</h4>' +
        (ef.grammar ? ('<p><strong>Grammar:</strong> ' + escapeHtml(ef.grammar) + '</p>') : '') +
        (ef.clarity ? ('<p><strong>Clarity:</strong> ' + escapeHtml(ef.clarity) + '</p>') : '') +
        (ef.vocabulary ? ('<p><strong>Vocabulary:</strong> ' + escapeHtml(ef.vocabulary) + '</p>') : '') +
        (ef.fluency ? ('<p><strong>Fluency:</strong> ' + escapeHtml(ef.fluency) + '</p>') : '') +
        (ef.coherence ? ('<p><strong>Coherence:</strong> ' + escapeHtml(ef.coherence) + '</p>') : '') +
        (fillers ? ('<p><strong>Filler words:</strong></p>' + fillers) : '') +
        (ef.communicationFeedback ? ('<p><strong>Coaching tip:</strong> ' + escapeHtml(ef.communicationFeedback) + '</p>') : '') +
        (evaln.improvedEnglishAnswer ? ('<p><strong>Improved phrasing:</strong> ' + escapeHtml(evaln.improvedEnglishAnswer) + '</p>') : '') +
      '</div>'
    );
  }

  function evalBlock(title, text){
    if(!text) return '';
    return '<div class="eval-block"><h4>' + escapeHtml(title) + '</h4><p>' + escapeHtml(text) + '</p></div>';
  }

  document.getElementById('session-end').addEventListener('click', finishInterview);

  function finishInterview(){
    TTS.stop();
    Interview.end();
    location.hash = '#report';
  }

  /* ============================================================
     REPORT PAGE
  ============================================================ */
  async function renderReport(){
    if(!Interview.current()){
      navigate('setup', true);
      return;
    }
    var report = Interview.buildReport();

    // Finalize the Supabase-backed interview record exactly once per session:
    // completed with real scores if anything was answered, abandoned otherwise.
    if(currentInterviewId){
      if(report.completedQuestions > 0){ CloudInterviews.complete(currentInterviewId, report); }
      else { CloudInterviews.abandon(currentInterviewId); }
      currentInterviewId = null;
    } else if(!Auth.isConfigured() && report.completedQuestions > 0){
      // No cloud account exists yet — keep the dashboard/history demo usable locally.
      LocalPractice.save(report);
    }

    var body = document.getElementById('report-body');
    document.getElementById('report-sub').textContent =
      report.role + ' · ' + (INTERVIEW_TYPE_LABELS[report.type] || report.type) + ' · Completed ' + report.completedQuestions + ' of ' + report.totalQuestions + ' questions';

    if(report.completedQuestions === 0){
      body.innerHTML =
        '<div class="empty-state"><h2>No questions were answered</h2>' +
        '<p>Start a new interview whenever you\'re ready — your report appears once you\'ve answered at least one question.</p>' +
        '<a class="btn btn-primary btn-lg" href="#rounds">Start a New Interview</a></div>';
      return;
    }

    body.innerHTML =
      '<div class="stat-grid">' +
        statCard('Overall Score', report.overallScore) +
        statCard('Technical Knowledge', report.technical) +
        statCard('Problem Solving', report.problemSolving) +
        statCard('Communication', report.communication) +
        statCard('Confidence', report.confidence) +
        statCard('Answer Quality', report.answerQuality) +
        (report.hadSpokenAnswers ? statCard('English Practice', report.englishScore) : '') +
      '</div>' +
      englishPracticeSection(report) +
      reportList('Strengths', report.strengths) +
      reportList('Weaknesses', report.weaknesses) +
      reportList('Recommended Topics to Study', report.recommendedTopics) +
      reportList('Personalized Improvement Plan', report.improvementPlan) +
      '<div class="answer-actions" style="margin-top:12px;">' +
        '<button class="btn btn-primary btn-lg" type="button" id="btn-save-report">← Back to Dashboard</button>' +
        '<a class="btn btn-ghost btn-lg" href="#rounds">Start New Interview</a>' +
      '</div>';

    document.getElementById('btn-save-report').addEventListener('click', function(){
      navigate('dashboard', true);
    });
  }

  function englishPracticeSection(report){
    if(!report.hadSpokenAnswers){
      return '<div class="eval-block" style="margin-top:8px;"><h4>English Speaking Practice</h4>' +
        '<p>English speaking analysis was not available because this interview was completed using typed answers.</p></div>';
    }
    var fillerHtml = '';
    if(report.fillerWordSummary && report.fillerWordSummary.length){
      fillerHtml = '<p><strong>Filler words noticed:</strong></p><ul class="list-plain">' +
        report.fillerWordSummary.map(function(f){
          return '<li>' + escapeHtml(f.word) + ' — ' + f.count + ' time' + (f.count === 1 ? '' : 's') + '</li>';
        }).join('') + '</ul>';
    }
    return '<div class="eval-block" style="margin-top:8px;"><h4>English Speaking Practice — AI Communication Practice Score</h4>' +
      fillerHtml +
      reportList('English Improvement Areas', report.englishImprovementAreas) +
      '</div>';
  }

  function statCard(label, value){
    return '<div class="stat-card"><div class="stat-label">' + escapeHtml(label) + '</div>' +
      '<div class="stat-value gold">' + (value === null || value === undefined ? '—' : value + '%') + '</div></div>';
  }
  function reportList(title, items){
    if(!items || !items.length) return '';
    return '<div class="eval-block" style="margin-top:8px;"><h4>' + escapeHtml(title) + '</h4>' +
      '<ul class="list-plain">' + items.map(function(i){ return '<li>' + escapeHtml(i) + '</li>'; }).join('') + '</ul></div>';
  }

  /* ============================================================
     DASHBOARD PAGE
  ============================================================ */
  async function renderDashboard(){
    var name = Auth.displayName();
    document.getElementById('dashboard-title').textContent = name ? ('Welcome, ' + name) : 'Welcome to SmartHire Prep';
    var body = document.getElementById('dashboard-body');

    if(!Auth.isConfigured()){
      renderLocalPracticeDashboard(body);
      return;
    }

    body.innerHTML = '<p style="color:var(--text-dim);">Loading your interview history…</p>';
    var list = await CloudInterviews.list();

    if(!list.length){
      body.innerHTML =
        '<div class="empty-state">' +
        '<h2>Ready for your first AI interview?</h2>' +
        '<p>0 Interviews · — · No completed interviews</p>' +
        '<a class="btn btn-primary btn-lg" href="#rounds">Start Interview</a>' +
        '</div>';
      return;
    }

    function avgOf(field){
      var vals = list.map(function(r){ return r[field]; }).filter(function(v){ return typeof v === 'number'; });
      if(!vals.length) return '—';
      return Math.round(vals.reduce(function(a,b){ return a+b; }, 0) / vals.length) + '%';
    }
    var scores = list.map(function(r){ return r.overall_score; }).filter(function(v){ return typeof v === 'number'; });
    var latestScore = typeof list[0].overall_score === 'number' ? list[0].overall_score + '%' : '—';
    var bestScore = scores.length ? Math.max.apply(null, scores) + '%' : '—';

    var html = '<div class="stat-grid">' +
      '<div class="stat-card"><div class="stat-label">Total Interviews</div><div class="stat-value">' + list.length + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Average Score</div><div class="stat-value gold">' + avgOf('overall_score') + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Latest Score</div><div class="stat-value gold">' + latestScore + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Best Score</div><div class="stat-value gold">' + bestScore + '</div></div>' +
      '</div>';

    if(list.length >= 2){
      var half = Math.floor(list.length / 2);
      var recentHalf = list.slice(0, half).map(function(r){ return r.overall_score; }).filter(function(v){ return typeof v==='number'; });
      var olderHalf = list.slice(half).map(function(r){ return r.overall_score; }).filter(function(v){ return typeof v==='number'; });
      if(recentHalf.length && olderHalf.length){
        var rAvg = recentHalf.reduce(function(a,b){return a+b;},0)/recentHalf.length;
        var oAvg = olderHalf.reduce(function(a,b){return a+b;},0)/olderHalf.length;
        var trend = rAvg > oAvg + 2 ? 'trending up' : (rAvg < oAvg - 2 ? 'trending down' : 'holding steady');
        html += '<p style="color:var(--text-dim); margin-bottom:24px;">Your average score is ' + trend + ' across your recent interviews.</p>';
      }
    }

    html += '<div class="app-card"><h3 style="font-family:var(--font-head); margin-bottom:8px;">Recent Interviews</h3>';
    list.slice(0, 10).forEach(function(r){
      var date = r.completed_at ? new Date(r.completed_at).toLocaleDateString() : '';
      var speakingBadge = typeof r.english_score === 'number'
        ? (' · 🎙 Speaking Practice — English Communication: ' + r.english_score + '%')
        : '';
      html += '<div class="history-row"><div class="history-main"><strong>' + escapeHtml(r.job_role || '') + '</strong> — ' + escapeHtml(INTERVIEW_TYPE_LABELS[r.interview_type] || r.interview_type || '') +
        '<div class="history-meta">' + escapeHtml(date) + ' · ' + (r.answered_count || 0) + '/' + (r.question_count || 0) + ' answered' + escapeHtml(speakingBadge) + '</div></div>' +
        '<div class="history-score">' + (typeof r.overall_score === 'number' ? r.overall_score + '%' : '—') + '</div></div>';
    });
    html += '</div>';
    html += '<div class="answer-actions" style="margin-top:24px;"><a class="btn btn-primary btn-lg" href="#rounds">Start Another Interview</a> <a class="btn btn-ghost btn-lg" href="#history">View Full History</a></div>';

    body.innerHTML = html;
  }

  function renderLocalPracticeDashboard(body){
    var list = LocalPractice.list();
    var html = configBanner();

    if(!list.length){
      html += '<div class="empty-state">' +
        '<h2>Ready for your first AI interview?</h2>' +
        '<p>0 Interviews · — · No completed interviews</p>' +
        '<a class="btn btn-primary btn-lg" href="#rounds">Start Interview</a>' +
        '</div>';
      body.innerHTML = html;
      return;
    }

    function avgOf(field){
      var vals = list.map(function(r){ return r[field]; }).filter(function(v){ return typeof v === 'number'; });
      if(!vals.length) return '—';
      return Math.round(vals.reduce(function(a, b){ return a + b; }, 0) / vals.length) + '%';
    }
    var scores = list.map(function(r){ return r.overallScore; }).filter(function(v){ return typeof v === 'number'; });
    var latestScore = typeof list[0].overallScore === 'number' ? list[0].overallScore + '%' : '—';
    var bestScore = scores.length ? Math.max.apply(null, scores) + '%' : '—';

    html += '<div class="stat-grid">' +
      '<div class="stat-card"><div class="stat-label">Total Interviews</div><div class="stat-value">' + list.length + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Average Score</div><div class="stat-value gold">' + avgOf('overallScore') + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Latest Score</div><div class="stat-value gold">' + latestScore + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Best Score</div><div class="stat-value gold">' + bestScore + '</div></div>' +
      '</div>';

    html += '<div class="app-card"><h3 style="font-family:var(--font-head); margin-bottom:8px;">Recent Interviews (local practice — not saved to an account)</h3>';
    list.slice(0, 10).forEach(function(r){
      var date = r.completedAt ? new Date(r.completedAt).toLocaleDateString() : '';
      html += '<div class="history-row"><div class="history-main"><strong>' + escapeHtml(r.role || '') + '</strong> — ' + escapeHtml(INTERVIEW_TYPE_LABELS[r.type] || r.type || '') +
        '<div class="history-meta">' + escapeHtml(date) + ' · ' + (r.completedQuestions || 0) + '/' + (r.totalQuestions || 0) + ' answered</div></div>' +
        '<div class="history-score">' + (typeof r.overallScore === 'number' ? r.overallScore + '%' : '—') + '</div></div>';
    });
    html += '</div>';
    html += '<div class="answer-actions" style="margin-top:24px;"><a class="btn btn-primary btn-lg" href="#rounds">Start Another Interview</a></div>';

    body.innerHTML = html;
  }

  /* ============================================================
     HISTORY PAGE — list saved interviews, view a saved report
     without regenerating any AI evaluation.
  ============================================================ */
  async function renderHistory(){
    var body = document.getElementById('history-body');
    if(!Auth.isConfigured()){
      body.innerHTML = configBanner() +
        '<p style="color:var(--text-dim); margin-top:16px;">Local practice results are shown on your <a href="#dashboard" style="color:var(--soft-gold);">Dashboard</a> instead of a full history list.</p>';
      return;
    }
    body.innerHTML = '<p style="color:var(--text-dim);">Loading your interview history…</p>';
    var list = await CloudInterviews.list();

    if(!list.length){
      body.innerHTML = '<div class="empty-state"><h2>No interview history yet</h2>' +
        '<p>Completed interviews will appear here.</p>' +
        '<a class="btn btn-primary btn-lg" href="#rounds">Start Interview</a></div>';
      return;
    }

    var html = '<div class="app-card">';
    list.forEach(function(r){
      var date = r.completed_at ? new Date(r.completed_at).toLocaleDateString() : '';
      html += '<div class="history-row"><div class="history-main"><strong>' + escapeHtml(r.job_role || '') + '</strong> — ' + escapeHtml(INTERVIEW_TYPE_LABELS[r.interview_type] || r.interview_type || '') +
        '<div class="history-meta">Score: ' + (typeof r.overall_score === 'number' ? r.overall_score + '%' : '—') + ' · ' + (r.question_count || 0) + ' Questions · ' + escapeHtml(date) + '</div></div>' +
        '<button class="btn btn-ghost" type="button" data-view-report="' + escapeHtml(r.id) + '">View Report</button></div>';
    });
    html += '</div><div id="history-detail" style="margin-top:24px;"></div>';
    body.innerHTML = html;

    body.querySelectorAll('[data-view-report]').forEach(function(btn){
      btn.addEventListener('click', async function(){
        var detail = document.getElementById('history-detail');
        detail.innerHTML = '<p style="color:var(--text-dim);">Loading saved report…</p>';
        detail.scrollIntoView({ behavior: 'smooth' });
        var data = await CloudInterviews.getWithAnswers(this.getAttribute('data-view-report'));
        if(!data){ detail.innerHTML = '<div class="banner banner-error">Could not load this report.</div>'; return; }
        renderSavedReport(data.interview, data.answers, detail);
      });
    });
  }

  function renderSavedReport(iv, answers, container){
    var html = '<div class="app-card">' +
      '<h3 style="font-family:var(--font-head); margin-bottom:14px;">' + escapeHtml(iv.job_role) + ' — ' + escapeHtml(INTERVIEW_TYPE_LABELS[iv.interview_type] || iv.interview_type) + '</h3>' +
      '<div class="stat-grid">' +
        statCard('Overall Score', iv.overall_score) +
        statCard('Technical', iv.technical_score) +
        statCard('Communication', iv.communication_score) +
        (typeof iv.english_score === 'number' ? statCard('English Practice', iv.english_score) : '') +
      '</div>' +
      '<p class="field-hint">Difficulty: ' + escapeHtml(iv.difficulty || '—') + ' · Language: ' + escapeHtml(iv.language || '—') +
      ' · ' + (iv.completed_at ? new Date(iv.completed_at).toLocaleDateString() : '') + '</p>';

    answers.forEach(function(a, i){
      html += '<div class="eval-block" style="margin-top:18px; padding-top:16px; border-top:1px dashed rgba(245,247,250,0.12);">' +
        '<h4>Q' + (i + 1) + '. ' + escapeHtml(a.question) + '</h4>' +
        '<p><strong>Answer' + (a.answer_mode === 'spoken' ? ' (spoken)' : '') + ':</strong> ' + escapeHtml(a.answer) + '</p>' +
        (typeof a.score === 'number' ? ('<p><strong>Score:</strong> ' + a.score + '%</p>') : '') +
        (a.what_was_good ? ('<p><strong>What went well:</strong> ' + escapeHtml(a.what_was_good) + '</p>') : '') +
        (a.what_was_wrong ? ('<p><strong>What to improve:</strong> ' + escapeHtml(a.what_was_wrong) + '</p>') : '') +
      '</div>';
    });
    html += '</div>';
    container.innerHTML = html;
  }

  /* ============================================================
     WIRE ROUTER TO PAGE-SPECIFIC RENDERERS
  ============================================================ */
  var origRouter = router;
  window.addEventListener('DOMContentLoaded', async function(){
    initVoiceControls();
    // Restore the saved name BEFORE the first route is
    // evaluated, so a signed-in user refreshing the page never flashes
    // to the sign-in screen or loses their place.
    try{ await Auth.init(); }catch(e){}
    updateNavForAuth();
    router();
    var hash = (location.hash || '#home').slice(1);
    if(hash === 'session') renderSession();
    if(hash === 'report') renderReport();
  });
  window.addEventListener('hashchange', function(){
    var hash = (location.hash || '#home').slice(1);
    if(hash === 'session') renderSession();
    if(hash === 'report') renderReport();
  });

})();
