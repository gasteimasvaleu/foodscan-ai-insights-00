# Tirar a tela cinza com "play" antes da splash no Android

## O que verifiquei
- A imagem do primeiro quadro (`splash-frame.png`) já existe no app.
- O vídeo da abertura não diz qual imagem mostrar enquanto carrega. Sem isso, o Android mostra o fundo cinza padrão com um ícone de play até o vídeo começar.

## O que muda
- Enquanto o vídeo carrega, aparece a imagem `splash-frame.png` no lugar da tela cinza.
- Uma camada com essa mesma imagem fica por cima do vídeo e só some quando ele começa a tocar de fato. Assim o ícone de play não aparece nem por um instante.
- iPhone e site continuam iguais.

## Detalhes técnicos
- `src/components/SplashScreen.tsx` (só o ramo WebSplash): adicionar `poster="/splash-frame.png"` ao `<video>`. Adicionar `<img>` absoluto sobreposto, controlado pelo estado `playing`, que vira true no `onPlaying`.
- Vai por Live Update, sem build novo.
