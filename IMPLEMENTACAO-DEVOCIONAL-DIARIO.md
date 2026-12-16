# Implementação do devocional diário automático

## O que mudou

- A tela existente `src/components/DevotionalsView.tsx` continua sendo o ponto de entrada da aba Palavra.
- Foi criado `src/components/BibleView.tsx` com a estrutura de navegação dos 66 livros e capítulos da ACF 2011; o texto dos versículos ainda não é carregado.
- A aba Palavra agora alterna entre Devocional do dia e Bíblia online ACF.
- O devocional exibido inicialmente passa a ser escolhido automaticamente pela data local do dispositivo.
- Os registros são ordenados pela data `createdAt` (mais antigo primeiro); em caso de empate ou ausência de data, o ID do documento é usado como desempate.
- A rotação avança um registro por dia e reinicia quando chega ao fim da lista.
- A data é verificada a cada minuto, então a tela atualiza quando o aplicativo permanece aberto durante a virada do dia.
- A lista permite abrir qualquer devocional e oferece um botão para voltar ao conteúdo do dia.

## Compatibilidade preservada

- Nenhum campo foi adicionado ou removido de `Devotional`.
- Nenhuma coleção, documento ou regra do Firestore foi alterada.
- O carregamento existente de até 50 registros foi preservado.
- O filtro existente de `published == true` para visitantes foi preservado.
- Cadastro, edição, publicação e exclusão pelo painel administrativo não foram modificados.
- TV, rádio, streaming e navegação principal não foram modificados.

## Critério da rotação

A rotação usa a data local (ano/mês/dia) convertida em número de dias desde 01/01/1970. O índice é calculado pelo resto da divisão desse número pela quantidade de devocionais carregados. Assim, todos os dispositivos com a mesma lista e a mesma data local selecionam o mesmo registro.

## Bíblia ACF

A navegação de livros e capítulos foi preparada nesta etapa. A leitura integral não foi conectada. A Sociedade Bíblica Trinitariana do Brasil informa que a ACF pode ser citada até 1.100 versículos sob condições específicas; acima desse limite, é necessária autorização prévia por escrito. A integração completa deverá aguardar autorização escrita ou uma fonte/API que comprove possuir licença para disponibilizar o texto integral.

## Pacote de 30 devocionais bíblicos

Foi adicionado `src/data/initialDevotionals.ts` com 30 devocionais originais. Cada registro contém uma referência bíblica específica, uma explicação contextual da passagem, uma reflexão prática e uma oração. As reflexões e orações são textos devocionais originais, não citações bíblicas. Não foi reproduzido o texto integral da tradução ACF.

No painel administrativo, na seção **Palavra & Estudos**, o botão **Importar 30 devocionais bíblicos** adiciona os documentos à coleção `devotionals`. A importação é não destrutiva: verifica os IDs e não sobrescreve documentos já existentes. É necessário estar autenticado como administrador.
