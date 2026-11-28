const R = String.raw;
const H = "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n";
const NO = `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct No{int valor;struct No*prox;}No;\n`;
const SORT = (name: string, body: string) => `#include <stdio.h>\nvoid ${name}(int *v,int n){${body}}`;
export const SOL: Record<string, string> = {
  "e1-lista-seq": R`#include <stdio.h>
#define MAX 100
typedef struct{int v[MAX];int n;}Lista;
int inserir_pos(Lista*l,int pos,int x){if(pos<0||pos>l->n||l->n>=MAX)return 0;for(int i=l->n;i>pos;i--)l->v[i]=l->v[i-1];l->v[pos]=x;l->n++;return 1;}
int remover_pos(Lista*l,int pos){if(pos<0||pos>=l->n)return 0;for(int i=pos;i<l->n-1;i++)l->v[i]=l->v[i+1];l->n--;return 1;}`,
  "e1-lista-ordenada": R`#include <stdio.h>
#define MAX 100
typedef struct{int v[MAX];int n;}Lista;
void inserir_ordenado(Lista*l,int x){if(l->n>=MAX)return;int i=l->n;while(i>0&&l->v[i-1]>x){l->v[i]=l->v[i-1];i--;}l->v[i]=x;l->n++;}
int buscar(const Lista*l,int x){for(int i=0;i<l->n;i++)if(l->v[i]==x)return i;return -1;}`,
  "e1-enc-inicio": `${NO}No*inserir_inicio(No*l,int x){No*n=malloc(sizeof(No));n->valor=x;n->prox=l;return n;}`,
  "e1-enc-fim": `${NO}No*inserir_fim(No*l,int x){No*n=malloc(sizeof(No));n->valor=x;n->prox=NULL;if(!l)return n;No*p=l;while(p->prox)p=p->prox;p->prox=n;return l;}`,
  "e1-enc-remover": `${NO}No*remover(No*l,int x){No*a=NULL,*p=l;while(p&&p->valor!=x){a=p;p=p->prox;}if(!p)return l;if(a)a->prox=p->prox;else l=p->prox;free(p);return l;}`,
  "e1-enc-inverter": `${NO}No*inverter(No*l){No*a=NULL;while(l){No*p=l->prox;l->prox=a;a=l;l=p;}return a;}`,
  "e1-dupla": `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct NoD{int valor;struct NoD*ant;struct NoD*prox;}NoD;
NoD*inserir_fim_d(NoD*l,int x){NoD*n=malloc(sizeof(NoD));n->valor=x;n->prox=NULL;n->ant=NULL;if(!l)return n;NoD*p=l;while(p->prox)p=p->prox;p->prox=n;n->ant=p;return l;}`,
  "e1-pilha-vet": `#include <stdio.h>\n#define MAX 5\ntypedef struct{int v[MAX];int topo;}Pilha;
int push(Pilha*p,int x){if(p->topo>=MAX)return 0;p->v[p->topo++]=x;return 1;}
int pop(Pilha*p,int*x){if(p->topo==0)return 0;*x=p->v[--p->topo];return 1;}`,
  "e1-pilha-enc": `${NO}void push(No**t,int x){No*n=malloc(sizeof(No));n->valor=x;n->prox=*t;*t=n;}
int pop(No**t,int*x){if(!*t)return 0;No*n=*t;*x=n->valor;*t=n->prox;free(n);return 1;}`,
  "e1-parenteses": R`${H}int main(void){char s[1001],st[1001];int t=0,ok=1;scanf("%1000s",s);
for(int i=0;s[i];i++){char c=s[i];if(c=='('||c=='['||c=='{')st[t++]=c;else{
 if(t==0){ok=0;break;}char a=st[--t];if((c==')'&&a!='(')||(c==']'&&a!='[')||(c=='}'&&a!='{')){ok=0;break;}}}
puts(ok&&t==0?"BALANCEADO":"DESBALANCEADO");return 0;}`,
  "e1-posfixa": `${H}int main(void){int n;long st[100];int t=0;char tok[32];scanf("%d",&n);
while(n--){scanf("%31s",tok);
 if(strlen(tok)==1&&strchr("+-*/",tok[0])){long b=st[--t],a=st[--t];long r=tok[0]=='+'?a+b:tok[0]=='-'?a-b:tok[0]=='*'?a*b:a/b;st[t++]=r;}
 else st[t++]=atol(tok);}
printf("%ld\\n",st[0]);return 0;}`,
  "e1-fila-circ": `#include <stdio.h>\n#define MAX 5\ntypedef struct{int v[MAX];int ini;int n;}Fila;
int enqueue(Fila*f,int x){if(f->n==MAX)return 0;f->v[(f->ini+f->n)%MAX]=x;f->n++;return 1;}
int dequeue(Fila*f,int*x){if(f->n==0)return 0;*x=f->v[f->ini];f->ini=(f->ini+1)%MAX;f->n--;return 1;}`,
  "e1-fila-enc": `${NO}typedef struct{No*ini;No*fim;}Fila;
void enqueue(Fila*f,int x){No*n=malloc(sizeof(No));n->valor=x;n->prox=NULL;if(f->fim)f->fim->prox=n;else f->ini=n;f->fim=n;}
int dequeue(Fila*f,int*x){if(!f->ini)return 0;No*n=f->ini;*x=n->valor;f->ini=n->prox;if(!f->ini)f->fim=NULL;free(n);return 1;}`,
  "e1-josephus": `${H}int main(void){int n,k;scanf("%d %d",&n,&k);int f=0;for(int i=2;i<=n;i++)f=(f+k)%i;printf("%d\\n",f+1);return 0;}`,
  "e1-bubble": SORT("bubble", "for(int i=0;i<n-1;i++)for(int j=0;j<n-1-i;j++)if(v[j]>v[j+1]){int t=v[j];v[j]=v[j+1];v[j+1]=t;}"),
  "e1-selection": SORT("selecao", "for(int i=0;i<n-1;i++){int m=i;for(int j=i+1;j<n;j++)if(v[j]<v[m])m=j;int t=v[i];v[i]=v[m];v[m]=t;}"),
  "e1-insertion": SORT("insercao", "for(int i=1;i<n;i++){int x=v[i],j=i-1;while(j>=0&&v[j]>x){v[j+1]=v[j];j--;}v[j+1]=x;}"),
  "e1-trocas": `${H}int main(void){int n,v[100],c=0;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&v[i]);
for(int i=0;i<n-1;i++){for(int j=0;j<n-1-i;j++){if(v[j]>v[j+1]){int t=v[j];v[j]=v[j+1];v[j+1]=t;c++;}}}
printf("%d\\n",c);return 0;}`,
  "e1-binaria": `#include <stdio.h>\nint busca_binaria(const int*v,int n,int x){int a=0,b=n-1;while(a<=b){int m=a+(b-a)/2;if(v[m]==x)return m;if(v[m]<x)a=m+1;else b=m-1;}return -1;}`,
};
