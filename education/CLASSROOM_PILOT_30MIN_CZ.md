# 30minutový pilotní scénář do výuky (CZ): 2D-Permeability-Simulator

> **Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0) — viz [education/LICENSE](LICENSE)  
> **Odkaz pro studenty:** `https://chemdatalab.github.io/2D-permeability-simulator/?lang=cz` (bez instalace a přihlášení, běží přímo v prohlížeči rovnou v češtině a v přehledném režimu *Výuka / Classroom*)  
> **Cílová skupina:** Biofyzika, fyzikální chemie, biofarmacie, farmakokinetika (přednáška / seminář / cvičení)

---

## 1. Časový harmonogram (30 minut)

| Čas | Blok | Aktivita |
| :---: | :--- | :--- |
| **0–3 min** | **Pre-check** | Anonymní 3otázkový konceptuální minitest (papír / Mentimeter / MS Forms) před otevřením simulátoru. |
| **3–13 min** | **Fáze 1: $K$ vs. $D$ & koncentrační skok** | Studenti ve dvojicích otevřou simulátor: (a) kliknou na horní odkaz **🔬 Začít minisimulátory K a D ↓** a porovnají *Minisimulátor 1* ($K / \log_{10} K$) a *Minisimulátor 2* ($D$ – voda vs. olej vs. lipidové jádro); (b) v horním menu vyberou **Úloha 2a (POPC, Nekonečné zředění)**, přepnou 1D graf mezi **`Graf: C(x)`** a **`Graf: u(x) = C/K`** (spojitá škálovaná koncentrace svázaná s chemickým potenciálem!), poté přepnou na **Úloha 2b (DPPC Gel)** pro porovnání $P_{\text{eff}}$ a $\tau_{\text{lag}}$ (~14× delší). |
| **13–23 min** | **Fáze 2: Krystalizace a ion trapping** | V horním menu vyberou 1 klikem **Úloha 3: BCS II přesycení a cake layer (Karbamazepin)** ($C_{A0} = 3{,}0\text{ mM}$, $S_{0,A} = 1{,}0\text{ mM}$, $k_{\text{cryst}} = 4{,}0\text{ ms}^{-1}$, $r_{\text{cake}} = 0{,}80$) pro sledování krystalků, **`⚠️ Cake vrstva`** a zploštění $C_{\text{rec}}(t)$ oproti **`Analytika`**; poté přepnou na **Úloha 5b: GI ion trapping (Žaludek pH 2,0 → Krev pH 7,4)** a porovnají kyselý Ibuprofen (hromadí se v krvi) s bazickým Lidocainem (zablokován v žaludku). |
| **23–28 min** | **Post-check + zpětná vazba** | Stejné 3 konceptuální otázky jako na začátku + 3 krátké otázky ke srozumitelnosti nástroje. |
| **28–30 min** | **Krátké shrnutí vyučujícího** | Společné vysvětlení kontinuity chemického potenciálu a škálované koncentrace ($u = C/K$, $\mu = \mu^\circ_{\text{voda}} + RT \ln u$) a omezení 1D předpokladu nekonečného zředění. |

---

## 2. Anonymní Pre-check / Post-check (identické otázky před a po)

*(Tip: Při spuštění přes Forms/Mentimeter ponechte kód přezdívky nebo jen srovnejte celkové procento správných odpovědí skupiny před a po.)*

1. **Koncentrační skok na rozhraní voda/membrána:**  
   V 1D koncentračním profilu $C(x)$ vidíte, že uvnitř lipidové membrány je koncentrace lipofilní látky $3\times$ vyšší než v donorové vodné komoře. Znamená to, že látka teče zpět do vody, nebo stále proniká dál do receptoru? Stručně vysvětlete proč.
   - [ ] Teče zpět do vody proti spádu koncentrace.
   - [ ] Stále proniká do receptoru, protože tok řídí gradient **chemického potenciálu** (spojitě vyjádřený škálovanou koncentrací $u = C/K$, $\mu = \mu^\circ_{\text{voda}} + RT \ln u$), který na rozhraní nemá skok.
   - [ ] Zastaví se přesně na rozhraní.
   - [ ] Nevím.

2. **Rozdíl mezi $K$ ($\log P$) a $D_{\text{mem}}$:**  
   Když porovnáte velmi lipofilní látku ($K = 15$) s hydrofilnější látkou stejné velikosti ($K = 0{,}5$), pohybuje se lipofilnější molekula uvnitř hydrofobního jádra lipidové dvojvrstvy rychleji?
   - [ ] Ano, vyšší $K$ přímo zrychluje difuzi $D_{\text{mem}}$ v membráně.
   - [ ] Ne, $K$ určuje termodynamické rozdělení (kolik molekul vstoupí do lipidové fáze), zatímco rychlost pohybu $D_{\text{mem}}$ brzdí vysoká mikroviskozita lipidového jádra.
   - [ ] Nevím.

3. **Přesycení a zdvojnásobení dávky nad $C_{\text{sat}}$:**  
   U těžko rozpustného léčiva (BCS třída II) překročíme v donorové komoře rozpustnost ($C_0 > C_{\text{sat}}$) a následně počáteční koncentraci ještě zdvojnásobíme. Jak se změní ustálený tok přes membránu?
   - [ ] Zdvojnásobí se úměrně počáteční koncentraci ($J \propto C_0$).
   - [ ] Nezdvojnásobí se — nad $C_{\text{sat}}$ se přebytek sráží na krystaly, volná koncentrace klesá k $C_{\text{sat}}$ a vzniklý povrchový *cake layer* navíc zvyšuje odpor membrány.
   - [ ] Nevím.

---

## 3. Klíč pro vyučujícího (stručný)

- **Q1:** Správná je druhá možnost. Na rovnovážném rozhraní platí $\mu_{\text{water}} = \mu_{\text{membrane}}$ ($u_{\text{water}} = u_{\text{membrane}}$), takže při $K > 1$ je $C_{\text{mem}} = K \cdot C_{\text{water}}$ bez porušení Fickova zákona ($\mathbf{J} = -\hat{D}\nabla u$).
- **Q2:** Správná je druhá možnost. *Minisimulátor 1* ukazuje termodynamické rozdělení ($K$), *Minisimulátor 2* ukazuje kinetické zpomalení Brownova pohybu v hustém hydrofobním jádru lipidových řetězců oproti vodě ($D_{\text{mem}} \ll D_{\text{wat}}$).
- **Q3:** Správná je druhá možnost („spring-and-parachute“ efekt + *cake layer resistance* $P_{\text{eff}} = P_0 / [1 + r_{\text{cake}}\bar{C}_{\text{precip}}]$).

---

## 4. Krátká anonymní zpětná vazba studentů (na konec hodiny)

1. Simulátor mi pomohl lépe si představit rozdíl mezi rozdělovacím koeficientem ($K$ / $`\log D(\text{pH})`$), difuzí $D$ a vlivem krystalizace:  
   `(1 – vůbec)   [ ] 1   [ ] 2   [ ] 3   [ ] 4   [ ] 5   (5 – výrazně)`
2. *Ovládání aplikace a pokyny byly srozumitelné bez nutnosti další technické pomoci:*  
   `(1 – vůbec)   [ ] 1   [ ] 2   [ ] 3   [ ] 4   [ ] 5   (5 – zcela)`
3. *Co bylo nejužitečnější a co byste v aplikaci nebo zadání upravil(a)?*  
   `__________________________________________________________________________`

---

## 5. Záznam vyučujícího (podklad pro vyhodnocení výuky v publikaci)

- **Datum / předmět / ročník:** `____________________`
- **Počet studentů ($N$):** `____` | **Zařízení a prohlížeče (problémy?):** `____________________`
- **Výsledky Pre → Post (% správně):** Q1: `___% → ___%` | Q2: `___% → ___%` | Q3: `___% → ___%` | Q4: `___% → ___%`
- **Průměrná zpětná vazba (1–5):** Porozumění: `____` | Srozumitelnost UI: `____`
- **Pozorované zádrhely a provedené úpravy v UI/pracovním listu:**  
  `__________________________________________________________________________`
