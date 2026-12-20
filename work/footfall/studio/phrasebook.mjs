// Game-specific vocabulary, available with no language pack or network.
// Phrase keys are derived locally from the sender's actual text. A sender
// cannot supply a different translation for a displayed sentence.
import {languages,fingerprint,QUAY} from './post-office.mjs'
export const labels={ja:'日本語',en:'English',ko:'한국어',zh:'中文',es:'Español',fr:'Français',de:'Deutsch',pt:'Português'}
const rows=`こんにちは！|Hello!|안녕하세요!|你好！|¡Hola!|Bonjour !|Hallo!|Olá!
一緒に飛ぼう|Let's fly together!|같이 날아요!|一起飞吧！|¡Volemos juntos!|Volons ensemble !|Lass uns zusammen fliegen!|Vamos voar juntos!
ありがとう！|Thank you!|고마워요!|谢谢！|¡Gracias!|Merci !|Danke!|Obrigado!
はじめまして！|Nice to meet you!|반가워요!|很高兴认识你！|¡Mucho gusto!|Enchanté !|Freut mich!|Prazer em conhecer você!
おはよう！|Good morning!|좋은 아침이에요!|早上好！|¡Buenos días!|Bonjour tout le monde !|Guten Morgen!|Bom dia!
こんばんは！|Good evening!|좋은 저녁이에요!|晚上好！|¡Buenas noches!|Bonsoir !|Guten Abend!|Boa noite!
おやすみなさい|Good night!|잘 자요!|晚安！|¡Que descanses!|Bonne nuit !|Gute Nacht!|Durma bem!
またね！|See you!|또 만나요!|再见！|¡Hasta luego!|À bientôt !|Bis bald!|Até mais!
どういたしまして|You're welcome!|천만에요!|不客气！|¡De nada!|De rien !|Gern geschehen!|De nada!
ごめんなさい|I'm sorry.|미안해요.|对不起。|Lo siento.|Désolé.|Tut mir leid.|Desculpe.
大丈夫だよ|It's okay.|괜찮아요.|没关系。|No pasa nada.|Pas de problème.|Kein Problem.|Tudo bem.
はい！|Yes!|네!|是的！|¡Sí!|Oui !|Ja!|Sim!
いいえ|No.|아니요.|不是。|No, gracias.|Non.|Nein.|Não.
いいね！|Sounds good!|좋아요!|好啊！|¡Me parece bien!|Bonne idée !|Klingt gut!|Boa ideia!
すごい！|Amazing!|대단해요!|太棒了！|¡Increíble!|Incroyable !|Unglaublich!|Incrível!
きれいだね|It's beautiful!|정말 아름다워요!|真美啊！|¡Qué bonito!|C'est beau !|Wie schön!|Que lindo!
おめでとう！|Congratulations!|축하해요!|恭喜！|¡Felicidades!|Bravo !|Glückwunsch!|Parabéns!
いい旅を！|Have a good trip!|즐거운 여행 되세요!|旅途愉快！|¡Buen viaje!|Bon voyage !|Gute Reise!|Boa viagem!
どこにいる？|Where are you?|어디에 있어요?|你在哪里？|¿Dónde estás?|Où es-tu ?|Wo bist du?|Onde você está?
一緒に遊ぼう|Let's play together!|같이 놀아요!|一起玩吧！|¡Juguemos juntos!|Jouons ensemble !|Lass uns zusammen spielen!|Vamos jogar juntos!
ちょっと待って|Wait a moment.|잠깐만 기다려 주세요.|等一下。|Espera un momento.|Attends un instant.|Warte kurz.|Espere um pouco.
今行くよ|I'm on my way.|지금 갈게요.|我这就来。|Ya voy.|J'arrive.|Ich komme schon.|Já estou indo.
ここにいるよ|I'm here.|여기 있어요.|我在这里。|Estoy aquí.|Je suis ici.|Ich bin hier.|Estou aqui.
ついてきて|Follow me!|따라오세요!|跟我来！|¡Sígueme!|Suis-moi !|Folge mir!|Venha comigo!
手伝ってください|Can you help me?|도와주세요.|请帮帮我。|¿Me ayudas?|Peux-tu m'aider ?|Kannst du mir helfen?|Pode me ajudar?
一緒に行こう|Let's go together!|같이 가요!|一起去吧！|¡Vamos juntos!|Allons-y ensemble !|Gehen wir zusammen!|Vamos juntos!
準備できたよ|I'm ready!|준비됐어요!|我准备好了！|¡Ya estoy listo!|Je suis prêt !|Ich bin bereit!|Estou pronto!
もう一回！|One more time!|한 번 더요!|再来一次！|¡Otra vez!|Encore une fois !|Noch einmal!|Mais uma vez!
交流広場で会おう|Meet me in the plaza.|교류 광장에서 만나요.|在交流广场见吧。|Nos vemos en la plaza.|On se retrouve sur la place.|Wir treffen uns auf dem Platz.|Encontre-me na praça.
港に戻ろう|Let's head back to the harbor.|항구로 돌아가요.|回港口吧。|Volvamos al puerto.|Retournons au port.|Zurück zum Hafen!|Vamos voltar ao porto.
花市場に行こう|Let's go to the flower market.|꽃시장에 가요.|去花市吧。|Vamos al mercado de flores.|Allons au marché aux fleurs.|Gehen wir zum Blumenmarkt.|Vamos ao mercado de flores.
列車に乗ろう|Let's take the train.|기차를 타요.|一起坐列车吧。|Tomemos el tren.|Prenons le train.|Nehmen wir den Zug.|Vamos de trem.
一緒に演奏しよう|Let's play music together!|함께 연주해요!|一起演奏吧！|¡Toquemos música juntos!|Jouons de la musique ensemble !|Lass uns zusammen musizieren!|Vamos tocar juntos!
パズルを解こう|Let's solve the puzzle.|퍼즐을 풀어요.|一起解谜吧。|Resolvamos el puzle.|Résolvons l'énigme.|Lösen wir das Rätsel.|Vamos resolver o quebra-cabeça.
夕焼けを見に行こう|Let's watch the sunset.|노을을 보러 가요.|去看晚霞吧。|Veamos la puesta de sol.|Allons voir le coucher du soleil.|Schauen wir uns den Sonnenuntergang an.|Vamos ver o pôr do sol.
写真を撮ろう|Let's take a picture.|사진을 찍어요.|一起拍照吧。|Hagamos una foto.|Prenons une photo.|Machen wir ein Foto.|Vamos tirar uma foto.
この街が好き！|I love this town!|이 마을이 좋아요!|我喜欢这座城市！|¡Me encanta esta ciudad!|J'adore cette ville !|Ich liebe diese Stadt!|Eu adoro esta cidade!
大風車が見えるよ|I can see the giant windmill.|커다란 풍차가 보여요.|我看到大风车了。|Veo el gran molino.|Je vois le grand moulin.|Ich sehe die große Windmühle.|Estou vendo o grande moinho.
迷っちゃった|I'm lost.|길을 잃었어요.|我迷路了。|Me he perdido.|Je me suis perdu.|Ich habe mich verlaufen.|Estou perdido.
何語を話しますか？|What language do you speak?|어떤 언어를 하세요?|你说什么语言？|¿Qué idioma hablas?|Quelle langue parles-tu ?|Welche Sprache sprichst du?|Que idioma você fala?
聞こえる？|Can you hear me?|들려요?|你能听见吗？|¿Me oyes?|Tu m'entends ?|Hörst du mich?|Está me ouvindo?
また明日！|See you tomorrow!|내일 만나요!|明天见！|¡Hasta mañana!|À demain !|Bis morgen!|Até amanhã!
ようこそ、風の大環港へ！|Welcome to the Wind Harbor!|바람의 항구에 오신 걸 환영합니다!|欢迎来到风之环港！|¡Te damos la bienvenida al Puerto del Viento!|Bienvenue au port du vent !|Willkommen im Windhafen!|Boas-vindas ao Porto do Vento!
ここで待つね|I'll wait here.|여기서 기다릴게요.|我在这里等你。|Te espero aquí.|Je t'attends ici.|Ich warte hier.|Vou esperar aqui.`.split('\n').map(row=>row.split('|'))
export const phrases=rows.map(row=>Object.fromEntries(languages.map((lang,i)=>[lang,row[i]])))
const lookup=new Map()
for(const [i,values] of rows.entries())for(const [j,raw] of values.entries()){
 if(!raw||values.length!==languages.length)throw Error('translation table row '+i)
 lookup.set(fingerprint(raw),{i,src:languages[j]})
}
const alias={
 ja:[[0,'やあ','やっほー','こんにちはー','どうも','こんにちわ'],[1,'いっしょに飛ぼう','一緒に飛びましょう','一緒に飛ばない？'],[2,'ありがとうございます','ありがと','どうもありがとう'],[3,'よろしく','よろしくお願いします','初めまして'],[4,'おはようございます'],[6,'おやすみ'],[7,'さようなら','バイバイ','じゃあね'],[11,'うん'],[13,'いいよ','了解'],[14,'すごいね','最高'],[15,'綺麗だね','きれい','綺麗'],[18,'今どこ','どこにいるの','どこにいますか'],[19,'遊ぼう','いっしょに遊ぼう','一緒に遊びませんか'],[20,'待って','ちょっと待ってください'],[21,'今行きます'],[24,'助けて','手伝って'],[29,'大環港に戻ろう'],[30,'花市場へ行こう'],[31,'電車に乗ろう'],[32,'合奏しよう'],[38,'道に迷いました']],
 en:[[0,'hey','hi','hey there','hello everyone','hiya'],[1,"let's fly",'lets fly together'],[2,'thanks','thank you very much','thanks a lot','thank you so much'],[7,'bye','goodbye','see you later'],[9,'sorry'],[11,'yeah'],[13,'okay','ok','sure','great idea'],[14,'wow','awesome','great'],[15,'so beautiful','beautiful'],[16,'congrats'],[19,"let's play",'play with me'],[20,'wait','just a moment'],[21,'on my way','omw'],[24,'help me','please help','help'],[26,'ready'],[27,'again'],[30,"let's go to the flower market together"],[32,"let's make music"],[38,'i am lost']],
 ko:[[0,'안녕'],[2,'감사합니다','고마워'],[7,'잘 가'],[19,'같이 놀자']],zh:[[0,'您好','大家好'],[2,'謝謝','谢谢你'],[7,'再見'],[19,'一起玩吧']],fr:[[0,'salut'],[2,'merci beaucoup'],[7,'au revoir']],de:[[0,'guten tag'],[2,'vielen dank']],pt:[[0,'oi'],[2,'obrigada'],[7,'tchau']],es:[[2,'muchas gracias'],[7,'adiós']]
}
for(const [src,sets] of Object.entries(alias))for(const [i,...names] of sets)for(const n of names)lookup.set(fingerprint(n),{i,src})
const invites=['{n}で待っています。','Meet me in district {n}.','{n} 지구에서 만나요.','在{n}区见面吧。','Nos vemos en el distrito {n}.','Rendez-vous dans le quartier {n}.','Wir treffen uns im Bezirk {n}.','Vamos nos encontrar no distrito {n}.']
export function invitation(d,lang='ja'){
 return d===QUAY?phrases[28][lang]:invites[Math.max(0,languages.indexOf(lang))].replace('{n}',String(d+1).padStart(3,'0'))
}
export function phraseMatch(text,target='ja'){
 const row=lookup.get(fingerprint(text))
 if(row)return {text:phrases[row.i][target],src:row.src,id:row.i}
 if(text.trim()==='♪')return {text:'♪',src:target,id:-1}
 const q=text.normalize('NFKC').match(/\b(\d{3})\b/u)||text.normalize('NFKC').match(/(?:^|[在])(\d{3})(?=[区で])/u)
 if(q&&+q[1]>0&&+q[1]<=500){
  const d=+q[1]-1
  for(const src of languages)if(fingerprint(text)===fingerprint(invitation(d,src)))return {text:invitation(d,target),src,id:-2}
 }
 return null
}
// Unknown sentences remain intact. Never replace just one word in free text.
export function phraseText(text,target){
 const one=phraseMatch(text,target)
 if(one)return one
 const parts=text.split(/(?<=[。.!?！？])\s*|\n+/u).map(s=>s.trim()).filter(s=>s&&fingerprint(s).replace(/\p{P}/gu,''))
 if(parts.length<2||parts.length>5)return null
 const found=parts.map(q=>phraseMatch(q,target))
 if(!found.every(Boolean))return null
 return {text:found.map(q=>q.text).join(['ja','zh'].includes(target)?'':' '),src:found[0].src,id:-3}
}
export function sourceOf(text,hint='auto'){
 const known=phraseText(text,'ja')
 if(known)return known.src
 if(languages.includes(hint))return hint
 if(/[\u3040-\u30ff]/u.test(text))return 'ja'
 if(/[\uac00-\ud7af\u1100-\u11ff]/u.test(text))return 'ko'
 if(/\p{Script=Han}/u.test(text))return 'zh'
 if(/\b(ich|auch|möchte|wie|nicht|oder|sehr|heute|jetzt|mein|habe|wieder)\b|[ßü]/iu.test(text))return 'de'
 if(/[¿¡ñ]|\b(quiero|estoy|ahora|estamos|puedes|dónde|cerca|vamos a)\b/iu.test(text))return 'es'
 if(/[ãõ]|\b(você|vocês|estou|quero|agora|obrigado)\b/iu.test(text))return 'pt'
 if(/[çœ]|\b(je|suis|vous|nous|avec|dans|avez|pour|ici|maintenant|chez|est-ce|très)\b/iu.test(text))return 'fr'
 return /[a-z]/i.test(text)?'en':''
}
