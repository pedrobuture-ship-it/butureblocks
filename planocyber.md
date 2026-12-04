# Plano: livro de Cibersegurança (Biblioteca do ButureBlocks)

## O pedido

- Um **livro novo na Biblioteca** sobre **cibersegurança**.
- Ensinar as **ferramentas do Kali Linux** e os **conceitos de segurança** do nível inicial ao intermediário.
- Mesmo formato dos outros livros: PT e EN, páginas de texto, quizzes, atividades em Python corrigidas por testes, glossário colecionável e o mesmo XP das trilhas.

## A ideia em uma frase

Um livro que acompanha um **teste de invasão de verdade, do começo ao fim**, contra uma empresa fictícia (a **Padaria Pão Quente**). Cada capítulo é uma fase do pentest e ensina a ferramenta do Kali daquela fase. Cada atividade em Python **reimplementa a lógica da ferramenta** (ou a defesa contra ela) sobre dados da Padaria.

## O limite do app (e como contornar)

O app **não roda o Kali**: as atividades são Python do próprio app, e muita gente usa Windows. Então:

1. **Os comandos aparecem como no terminal**, com a saída real e explicada linha a linha. Exemplo: um `nmap -sV` contra a Padaria e o que significa cada coluna.
2. **Os quizzes cobram a leitura dessas saídas**: "qual serviço está desatualizado?", "qual porta está filtrada?".
3. **As atividades reimplementam a ideia da ferramenta** em Python pequeno:
   - um scanner que classifica portas pela resposta (SYN-ACK, RST ou nada);
   - um ataque de dicionário com uma função de hash de brinquedo;
   - um detector de força bruta em `auth.log`.
   Assim a pessoa entende o que a ferramenta faz por dentro.
4. **Um capítulo ensina a montar o laboratório em casa**: Kali numa máquina virtual, rede isolada (host-only) e alvos feitos para isso (Metasploitable 2, DVWA, OWASP Juice Shop). Assim dá para repetir tudo de verdade, com segurança.

## Ética e lei (regra do livro inteiro)

- O primeiro capítulo é **obrigatório**: autorização por escrito, escopo, Lei 12.737/2012 (art. 154-A do Código Penal), Marco Civil, LGPD, bug bounty e divulgação responsável.
- Todo exemplo é contra **a Padaria fictícia** ou contra **o laboratório da própria pessoa**.
- O livro **explica o conceito** de técnicas como deauth no Wi-Fi, phishing, shell reversa e persistência, junto com a defesa. **Não traz** carga pronta (payload) nem passo a passo para usar fora de um laboratório.
- Toda técnica de ataque vem com **"como se defender"** na mesma página: o livro forma quem ataca **e** quem protege.

## Os capítulos (10)

A seção Biblioteca do README registra os livros atuais com 8 capítulos cada. Este assunto é maior, então a proposta é ter **10 capítulos** e cerca de 45 páginas.

1. **Hacking ético, lei e laboratório**
   - Conceitos: chapéu branco, cinza e preto; red, blue e purple team; a tríade CIA (confidencialidade, integridade, disponibilidade).
   - Fases de um pentest: reconhecimento, varredura, exploração, pós-exploração e relatório.
   - A lei (Lei 12.737/2012, Marco Civil, LGPD), autorização e escopo, bug bounty.
   - Montar o laboratório: VirtualBox/VMware, Kali, rede host-only, snapshots, Metasploitable, DVWA e Juice Shop; CTFs (TryHackMe, Hack The Box, picoCTF).
   - *Atividade*: **conferir o escopo**. Dada a lista de IPs e redes autorizadas (CIDR), dizer quais alvos estão **dentro** e quais estão **fora**. Liga com sub-redes do livro de Redes.
   - *Quiz*: situações de "posso ou não posso?".

2. **Linux para quem faz segurança**
   - Conteúdo: o Kali por dentro (categorias do menu, `apt`, `sudo`, `man`), shell, pipes, `grep`/`cut`/`awk`, processos e serviços, logs em `/var/log`.
   - Permissões revisitadas: SUID, SGID e sticky bit, e por que um SUID mal posto vira escalada de privilégio.
   - *Atividade*: ler uma listagem `ls -l` e apontar os arquivos **SUID de root** e os **graváveis por qualquer um**.
   - *Quiz*.

3. **Reconhecimento e OSINT**
   - Passivo × ativo.
   - Ferramentas: `whois`, `dig`/`host`, registros DNS (A, MX, TXT, NS), transferência de zona (`dig axfr`), `theHarvester`, `recon-ng`, Maltego (ideia), Google dorks, crt.sh e Certificate Transparency, Shodan (ideia), metadados com `exiftool`.
   - *Atividade*: de uma lista de registros DNS da Padaria, montar o **inventário de subdomínios e IPs**, sem repetir e já marcando o que está fora do escopo.
   - *Quiz*.

4. **Varredura e enumeração**
   - `nmap` a fundo: `-sS` × `-sT` × `-sU`, `-sV`, `-O`, `-p-`, `-T0..5`, scripts NSE, saídas `-oN`/`-oG`/`-oX`. Estados `open`, `closed` e `filtered`, e por quê.
   - `netcat` para pegar banner, `masscan` (ideia).
   - Enumeração de SMB (`enum4linux`, `smbclient`) e de SNMP.
   - *Atividade 1*: **mini-scanner**. Dada a tabela de respostas a SYN por porta (SYN-ACK, RST, nada ou ICMP inalcançável), classificar cada porta como o `nmap` faz.
   - *Atividade 2*: ler a saída **grepável** (`-oG`) e montar a tabela "porta, serviço, versão", ordenada.
   - *Quiz*: ler uma saída de `nmap`.

5. **Tráfego de rede: ver o que passa no fio**
   - Wireshark e `tcpdump`; filtros BPF × filtros de exibição.
   - Siga o fluxo TCP, senha em texto claro no HTTP e no FTP × TLS.
   - ARP e MITM com ARP spoofing (conceito e detecção); `bettercap` (ideia).
   - *Atividade*: num registro de pacotes, **detectar uma varredura SYN**: muitos SYN de uma origem sem o ACK final.
   - *Atividade*: detectar **ARP spoofing**, quando um IP aparece com dois MACs.
   - *Quiz*.

6. **Senhas, hashes e criptografia aplicada**
   - Conceitos: hash × criptografia × codificação (Base64 não é criptografia); sal; MD5, SHA-256, bcrypt e Argon2; tabelas arco-íris.
   - Quebra offline: John the Ripper e hashcat (modos, máscaras `?l?d`, regras), wordlists (`rockyou`), `crunch` e `cewl`.
   - Força bruta online: `hydra` e por que **limite de tentativas** e 2FA derrubam esse ataque.
   - *Atividade 1*: **espaço de chaves de uma máscara do hashcat** e o tempo para cobri-lo numa velocidade dada; entropia de uma senha em bits (`math.log2`).
   - *Atividade 2*: **ataque de dicionário com sal** sobre uma função de hash de brinquedo que o próprio enunciado define (sem bibliotecas).
   - *Atividade 3*: Base64 à mão, para provar que **qualquer um decodifica**.
   - *Quiz*.

7. **Ataques web (OWASP Top 10)**
   - Revisão de HTTP, cookies e sessão.
   - Burp Suite: proxy, Repeater e Intruder.
   - Descoberta de diretórios com `gobuster`/`ffuf`/`dirb`; `nikto`; `wpscan`.
   - Ataques: injeção de SQL (com `sqlmap`), XSS refletido e armazenado, CSRF, IDOR, path traversal e injeção de comando.
   - A defesa de cada um: consultas parametrizadas, escapar a saída, token CSRF, checar o dono do recurso, normalizar caminhos.
   - *Atividade 1*: **escapar HTML** (`<`, `>`, `&`, `"`, `'`) e mostrar que o XSS vira texto inofensivo.
   - *Atividade 2*: **normalizar um caminho** (`..`, `.`, barras duplas) e recusar o que sai da pasta pública. Barra o path traversal.
   - *Atividade 3*: um "banco" de brinquedo. Mostrar a consulta montada por concatenação (vulnerável) e a parametrizada (segura) para a mesma entrada `' OR '1'='1`.
   - *Quiz*.

8. **Exploração e pós-exploração**
   - Vulnerabilidades: CVE, CWE e **CVSS**; Exploit-DB e `searchsploit`.
   - Metasploit: `msfconsole`, módulos, `search`/`use`/`set`/`run`, payloads, sessões e Meterpreter (ideia).
   - Shell reversa × bind (conceito e como o firewall de saída ajuda).
   - Escalada de privilégio no Linux: `sudo -l`, SUID, cron, caminhos graváveis, kernel antigo; linPEAS (ideia).
   - Persistência e movimento lateral (conceito) e como o blue team percebe.
   - *Atividade*: **calcular a nota base do CVSS 3.1** a partir do vetor (`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` → 9,8) e a severidade (baixa, média, alta, crítica). A fórmula é pública e determinística.
   - *Quiz*.

9. **Wi-Fi e engenharia social**
   - Wi-Fi: WEP, WPA2 (handshake de 4 vias, PSK), WPA3, WPS; a suíte `aircrack-ng` (modo monitor, captura do handshake, ataque de dicionário offline); evil twin (conceito); defesas (senha longa, WPA3, 802.1X, WPS desligado).
   - Engenharia social: phishing, spear phishing, pretexting, *baiting*, *tailgating*; o Social-Engineer Toolkit (ideia); por que o elo mais fraco é humano.
   - *Atividade*: **pontuar uma URL suspeita**: domínio parecido (`paoquente.com.br.login-seguro.xyz`), IP no lugar do nome, `@` na URL, excesso de subdomínios, `http` sem TLS.
   - *Quiz*.

10. **Defesa, detecção, resposta e relatório**
    - Blue team: logs, SIEM, IDS/IPS (regras do Snort/Suricata), `fail2ban`, firewall (`iptables`/`nftables`, ordem das regras), hardening e o princípio do menor privilégio.
    - Resposta a incidentes (NIST): preparar, detectar e analisar, conter, erradicar, recuperar, lições aprendidas.
    - MITRE ATT&CK.
    - O **relatório de pentest**: sumário executivo, escopo, achados com severidade, evidência e recomendação.
    - Próximos passos: CTFs e certificações (Security+, eJPT, OSCP).
    - *Atividade 1*: um **fail2ban de brinquedo**. Ler linhas de `auth.log` e banir IPs com N falhas numa janela de tempo.
    - *Atividade 2*: **avaliar regras de firewall** na ordem (a primeira que casa vence) para uma lista de conexões.
    - *Quiz final* com cenários da Padaria.

**Total aproximado:** 10 capítulos, cerca de 45 páginas, 10 quizzes e **16 atividades**. O glossário ganha cerca de **100 termos**, entre eles: exploit, payload, CVE, CVSS, scan SYN, banner, OSINT, dork, hash, sal, rainbow table, XSS, SQLi, CSRF, IDOR, MITM, ARP spoofing, IDS, SIEM, privesc, SUID, reverse shell, pivoting, phishing, WPA2 e handshake.

## Fio condutor: a Padaria Pão Quente

A empresa fictícia aparece no livro inteiro:

| Capítulo | O que a pessoa faz com ela |
|---|---|
| 1 | Recebe o contrato e o escopo |
| 3 | Descobre os subdomínios |
| 4 | Faz a varredura e encontra o FTP velho e o site |
| 5 | Vê a senha passando no FTP |
| 6 | Quebra os hashes vazados |
| 7 | Acha a injeção de SQL no site de pedidos |
| 8 | Dá nota CVSS aos achados |
| 10 | Escreve o relatório e conserta tudo |

Os dados (DNS, saídas do `nmap`, `auth.log`, hashes) ficam num arquivo só (`ciber-dados.ts`), então todos os capítulos contam a mesma história, com os mesmos IPs e nomes.

## Opcional: terminal de laboratório simulado

Um **tipo de página novo**: um terminal falso do Kali. A pessoa digita os comandos do capítulo (`nmap -sV 10.10.0.5`, `gobuster dir -u …`) e recebe a saída gravada da Padaria. Comando errado recebe dica. Dá a sensação de "usar o Kali" sem instalar nada, e a página dá XP ao chegar ao resultado certo (ex.: "ache a porta do FTP").

- **Custo:** um componente novo, roteiros por capítulo (comando → saída, com variações aceitas) e testes. É mais ou menos o trabalho de dois capítulos.
- **Recomendação:** fazer depois do livro, numa versão própria, ou deixar de fora.

## Por dentro (código)

```
src/library/content/ciber.ts      os 10 módulos (bk-cy-c1 … c10)
src/library/content/cy1.ts … cy5.ts   capítulos (dois por arquivo, como es1/es2)
src/library/content/ciber-dados.ts    a Padaria: DNS, portas, logs, hashes
src/library/solutions*.ts         soluções de referência das atividades
src/library/expected.json         saídas (LIB_GEN=1 npx vitest run src/library/library.test.ts)
src/library/books.ts              livro bk-cy na estante (capa escura, ícone de escudo)
```

- Atividades no Python do app: `math`, `ord`/`chr`, operações de bits, dicionários e conjuntos já funcionam. Não usar `hashlib` nem `re`: os hashes e o Base64 são feitos à mão, o que é ótimo para ensinar.
- Cada atividade passa no CPython **e** no tradutor + GCC, como nos outros livros.
- O teste de localização (`localize.test.ts`) cobre o inglês, e o `library.test.ts` cobre ids, quizzes e soluções.

## Fases

- **Fase A**: estrutura, capa, os dados da Padaria e os capítulos 1 a 3.
- **Fase B**: capítulos 4 a 7 (o miolo técnico: `nmap`, tráfego, senhas e web).
- **Fase C**: capítulos 8 a 10 e o glossário completo.
- **Fase D**: README, `stack.md`, site (texto da Biblioteca e FAQ), notas e versão **0.7.0**, release e app local.
- *(Opcional)* **Fase E**: o terminal de laboratório simulado.

## Decisões que precisam de você

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| 1 | Tamanho | (a) 10 capítulos num livro só; (b) dois livros ("Cibersegurança 1" e "2") | **(a)**, com cerca de 45 páginas |
| 2 | Fio condutor | (a) pentest contínuo na Padaria fictícia; (b) exemplos soltos | **(a)**: prende a atenção e liga os capítulos |
| 3 | Terminal simulado | (a) agora; (b) depois, numa versão própria; (c) não fazer | **(b)** |
| 4 | Profundidade em técnicas sensíveis (Wi-Fi, phishing, shell reversa, persistência) | (a) conceito + defesa, sem passo a passo; (b) passo a passo de laboratório | **(a)**: o laboratório do capítulo 1 cobre a prática com segurança |
| 5 | Versão | 0.7.0 | **0.7.0** |

## Andamento

- [x] Fase A: estrutura, Padaria, capítulos 1–3
- [x] Fase B: capítulos 4–7
- [x] Fase C: capítulos 8–10 e glossário
- [x] Fase D: docs, site, versão 0.7.0 e release
- [ ] Fase E (opcional): terminal simulado
