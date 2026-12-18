/* ============================================================================
   MODULE CẬP NHẬT ĐỘI HÌNH & BIẾN ĐỘNG MÙA 2026/27 (CÁC GIẢI ĐANG CÓ TRONG GAME)
   - Ghi đè có kiểm soát các CLB khớp theo id/tên trong S.clubs và EURO_LEAGUES
   - Giữ an toàn cho file save cũ bằng cờ S.rosterSynced2627 + nút đồng bộ thủ công
   ============================================================================ */
(function () {
  if (window.__ROSTER_2026_27_LOADED__) return;
  window.__ROSTER_2026_27_LOADED__ = true;

  const ROSTER_2627 = {
    // Ngoại Hạng Anh (Premier League 2026/27)
    ars: {
      name: 'Arsenal',
      roster: [
        'David Raya|GK|87|31', 'Kepa Arrizabalaga|GK|80|32', 'Illan Meslier|GK|77|26',
        'William Saliba|DEF|89|25', 'Gabriel Magalhaes|DEF|88|28', 'Ben White|DEF|85|29',
        'Jurrien Timber|DEF|85|25', 'Riccardo Calafiori|DEF|84|24', 'Piero Hincapie|DEF|84|24',
        'Cristhian Mosquera|DEF|80|22', 'Ezri Konsa|DEF|83|28', 'Myles Lewis-Skelly|DEF|80|20',
        'Declan Rice|MID|89|27', 'Martin Odegaard|MID|89|27', 'Martin Zubimendi|MID|86|27',
        'Bruno Guimaraes|MID|87|29', 'Eberechi Eze|MID|85|28', 'Mikel Merino|MID|83|30',
        'Ethan Nwaneri|MID|81|19', 'Max Dowman|MID|76|16',
        'Bukayo Saka|FWD|89|25', 'Viktor Gyokeres|FWD|87|28', 'Kai Havertz|FWD|85|27',
        'Noni Madueke|FWD|82|24', 'Christos Tzolis|FWD|79|24'
      ]
    },
    avl: {
      name: 'Aston Villa',
      roster: [
        'Zion Suzuki|GK|80|24', 'Marco Bizot|GK|77|35',
        'Matty Cash|DEF|80|29', 'Pau Torres|DEF|84|29', 'Tyrone Mings|DEF|78|33',
        'Victor Lindelof|DEF|78|32', 'Taylor Harwood-Bellis|DEF|79|24', 'Ian Maatsen|DEF|80|24',
        'Matteo Ruggeri|DEF|79|24', 'Aaron Wan-Bissaka|DEF|80|29',
        'John McGinn|MID|81|32', 'Boubacar Kamara|MID|83|27', 'Amadou Onana|MID|82|25',
        'Ross Barkley|MID|77|33', 'Emiliano Buendia|MID|78|29', 'Leon Goretzka|MID|82|31',
        'Joao Gomes|MID|81|25', 'Lamare Bogarde|MID|75|22',
        'Nicolas Jackson|FWD|82|25', 'Alejandro Garnacho|FWD|82|22', 'Tammy Abraham|FWD|79|29',
        'Ibrahim Mbaye|FWD|76|18'
      ]
    },
    bou: {
      name: 'AFC Bournemouth',
      roster: [
        'Djordje Petrovic|GK|81|27', 'Fraser Forster|GK|74|38',
        'Julian Araujo|DEF|78|25', 'Adrien Truffert|DEF|80|25', 'James Hill|DEF|75|24',
        'Julio Soler|DEF|75|21', 'Antonio Silva|DEF|82|23', 'Bafode Diakite|DEF|79|25',
        'Adam Smith|DEF|74|35', 'Max Aarons|DEF|75|26', 'Juanlu Sanchez|DEF|77|23',
        'Lewis Cook|MID|78|29', 'David Brooks|MID|76|29', 'Alex Scott|MID|78|23',
        'Ryan Christie|MID|77|31', 'Tyler Adams|MID|78|27', 'Marcus Tavernier|MID|78|27',
        'Evanilson|FWD|82|27', 'Justin Kluivert|FWD|80|27', 'Ben Gannon-Doak|FWD|77|21',
        'Amine Adli|FWD|78|26', 'Junior Kroupi|FWD|77|20'
      ]
    },
    bre: {
      name: 'Brentford',
      roster: [
        'Caoimhin Kelleher|GK|81|28', 'Hakon Valdimarsson|GK|75|25',
        'Aaron Hickey|DEF|77|24', 'Rico Henry|DEF|77|29', 'Sepp van den Berg|DEF|78|24',
        'Nathan Collins|DEF|79|25', 'Kristoffer Ajer|DEF|78|28', 'Michael Kayode|DEF|77|22',
        'El Hadji Malick Diouf|DEF|76|22', 'Keane Lewis-Potter|DEF|76|25',
        'Yehor Yarmoliuk|MID|76|22', 'Mathias Jensen|MID|78|30', 'Josh Dasilva|MID|74|28',
        'Fabio Carvalho|MID|76|24', 'Antoni Milambo|MID|75|21', 'Mikkel Damsgaard|MID|79|26',
        'Vitaly Janelt|MID|77|28',
        'Kevin Schade|FWD|78|25', 'Igor Thiago|FWD|79|25', 'Dango Ouattara|FWD|77|24',
        'Callum Wilson|FWD|76|34', 'Jaidon Anthony|FWD|75|27'
      ]
    },
    bha: {
      name: 'Brighton & Hove Albion',
      roster: [
        'Bart Verbruggen|GK|81|24', 'Jason Steele|GK|74|36',
        'Lewis Dunk|DEF|80|35', 'Jaouen Hadjam|DEF|76|23', 'Pascal Struijk|DEF|77|27',
        'Ferdi Kadioglu|DEF|80|27', 'Maxim De Cuyper|DEF|79|25', 'Olivier Boscagli|DEF|78|29',
        'Luka Vuskovic|DEF|76|19',
        'Kaoru Mitoma|MID|82|29', 'Jack Hinshelwood|MID|77|21', 'Yankuba Minteh|MID|79|22',
        'Georginio Rutter|MID|79|24', 'Pascal Gross|MID|80|35', 'Diego Gomez|MID|76|23',
        'Yasin Ayari|MID|76|23', 'Mats Wieffer|MID|78|27', 'Matt O\'Riley|MID|79|26',
        'Stefanos Tzimas|FWD|76|20', 'Evan Ferguson|FWD|78|22', 'Charalampos Kostoulas|FWD|75|19',
        'Danny Welbeck|FWD|77|36'
      ]
    },
    che: {
      name: 'Chelsea',
      roster: [
        'Emiliano Martinez|GK|86|34', 'Gabriel Slonina|GK|75|22', 'Mike Penders|GK|74|21',
        'Wesley Fofana|DEF|82|25', 'Levi Colwill|DEF|84|23', 'Reece James|DEF|84|27',
        'Malo Gusto|DEF|82|23', 'Jorrel Hato|DEF|80|20', 'Maxence Lacroix|DEF|81|26',
        'Valentin Barco|DEF|77|22', 'Josh Acheampong|DEF|76|20',
        'Cole Palmer|MID|88|24', 'Moises Caicedo|MID|86|25', 'Romeo Lavia|MID|80|22',
        'Morgan Rogers|MID|82|24', 'Jordan Henderson|MID|77|36', 'Estevao|MID|81|19',
        'Pedro Neto|FWD|82|26', 'Joao Pedro|FWD|82|25', 'Jamie Gittens|FWD|80|22',
        'Emmanuel Emegha|FWD|78|23', 'Geovany Quenda|FWD|78|19'
      ]
    },

    // La Liga (cập nhật 2026/27)
    atm: {
      name: 'Atletico Madrid',
      roster: [
        'Jan Oblak|GK|88|33', 'Juan Musso|GK|79|32',
        'Cristian Romero|DEF|87|28', 'Robin Le Normand|DEF|84|30', 'David Hancko|DEF|83|28',
        'Marcos Llorente|DEF|84|31', 'Alejandro Grimaldo|DEF|86|31', 'Marc Pubill|DEF|78|23',
        'Koke|MID|82|34', 'Pablo Barrios|MID|82|23', 'Morten Hjulmand|MID|83|27',
        'Alex Baena|MID|84|25', 'Giuliano Simeone|MID|79|23', 'Lee Kang-in|MID|81|25',
        'Julian Alvarez|FWD|88|26', 'Alexander Sorloth|FWD|83|29', 'Ademola Lookman|FWD|83|29',
        'Jonathan David|FWD|82|26'
      ]
    },

    // Bundesliga (cập nhật 2026/27)
    lev: {
      name: 'Bayer Leverkusen',
      roster: [
        'Mark Flekken|GK|82|33', 'Janis Blaswich|GK|76|35',
        'Edmond Tapsoba|DEF|85|27', 'Facundo Medina|DEF|81|27', 'Miguel Gutierrez|DEF|82|25',
        'Jarell Quansah|DEF|80|23', 'Loic Bade|DEF|81|26', 'Guela Doue|DEF|78|24',
        'Equi Fernandez|MID|80|24', 'Robert Andrich|MID|81|32', 'Jonas Hofmann|MID|78|34',
        'Malik Tillman|MID|80|24', 'Ibrahim Maza|MID|79|21', 'Aleix Garcia|MID|82|29',
        'Patrik Schick|FWD|83|30', 'Afonso Moreira|FWD|77|21', 'Moussa Diaby|FWD|82|27',
        'Martin Terrier|FWD|80|29', 'Christian Kofane|FWD|75|20'
      ]
    }
  };

  function applyRoster2627(force = false) {
    if (typeof S === 'undefined' || !S || !Array.isArray(S.clubs)) return false;
    if (!force && S.rosterSynced2627) return true;

    let updated = 0;
    S.clubs.forEach(club => {
      const entry = ROSTER_2627[club.id] || Object.values(ROSTER_2627).find(x => x.name === club.name);
      if (!entry || typeof parsePlayer !== 'function') return;

      const oldByName = new Map((club.players || []).map(p => [p.name.toLowerCase(), p]));
      club.players = entry.roster.map((line, i) => {
        const fresh = parsePlayer(line, club.name);
        const prev = oldByName.get(fresh.name.toLowerCase());
        if (prev) {
          fresh.goals = prev.goals || 0;
          fresh.assists = prev.assists || 0;
          fresh.yellow = prev.yellow || 0;
          fresh.suspended = prev.suspended || 0;
          fresh.injured = prev.injured || 0;
          fresh.fitness = prev.fitness ?? 100;
          fresh.morale = prev.morale ?? 82;
        }
        fresh.shirt = fresh.shirt || (i + 1);
        return fresh;
      });
      const top11 = club.players.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 11);
      club.baseOvr = Math.round(top11.reduce((s, p) => s + p.ovr, 0) / Math.max(1, top11.length));
      updated++;
    });

    S.rosterSynced2627 = true;
    if (typeof ensureValidLineup === 'function') ensureValidLineup();
    if (typeof saveGame === 'function') saveGame();
    return updated;
  }

  window.syncRoster2026_27 = function () {
    const count = applyRoster2627(true);
    if (typeof renderView === 'function') renderView();
    if (typeof toast === 'function') toast(`Đã cập nhật đội hình mùa 2026/27 cho ${count} CLB khớp dữ liệu.`);
  };

  const prevRender = window.renderView;
  window.renderView = function () {
    applyRoster2627(false);
    if (typeof prevRender === 'function') return prevRender();
  };

  setTimeout(() => {
    const count = applyRoster2627(false);
    if (count && typeof renderView === 'function') renderView();
  }, 520);
})();