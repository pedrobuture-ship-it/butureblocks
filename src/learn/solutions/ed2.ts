const R = String.raw;
const H = "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n";
const T = `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct No{int valor;struct No*esq;struct No*dir;}No;\n`;
const S = (body: string) => `#include <stdio.h>\n#include <stdlib.h>\n${body}`;
export const SOL: Record<string, string> = {
  "e2-percursos": R`${T}
void pre_ordem(No*r){if(!r)return;printf("%d ",r->valor);pre_ordem(r->esq);pre_ordem(r->dir);}
void em_ordem(No*r){if(!r)return;em_ordem(r->esq);printf("%d ",r->valor);em_ordem(r->dir);}
void pos_ordem(No*r){if(!r)return;pos_ordem(r->esq);pos_ordem(r->dir);printf("%d ",r->valor);}`,
  "e2-altura": `${T}
int altura(No*r){if(!r)return 0;int a=altura(r->esq),b=altura(r->dir);return 1+(a>b?a:b);}
int contar_nos(No*r){return r?1+contar_nos(r->esq)+contar_nos(r->dir):0;}`,
  "e2-bst-inserir": `${T}
No*inserir(No*r,int x){if(!r){No*n=malloc(sizeof(No));n->valor=x;n->esq=n->dir=NULL;return n;}if(x<r->valor)r->esq=inserir(r->esq,x);else if(x>r->valor)r->dir=inserir(r->dir,x);return r;}
int buscar(No*r,int x){if(!r)return 0;if(x==r->valor)return 1;return x<r->valor?buscar(r->esq,x):buscar(r->dir,x);}`,
  "e2-bst-remover": `${T}
static No*minimo(No*r){while(r->esq)r=r->esq;return r;}
No*remover(No*r,int x){
  if(!r)return NULL;
  if(x<r->valor)r->esq=remover(r->esq,x);
  else if(x>r->valor)r->dir=remover(r->dir,x);
  else{
    if(!r->esq){No*t=r->dir;free(r);return t;}
    if(!r->dir){No*t=r->esq;free(r);return t;}
    No*s=minimo(r->dir);r->valor=s->valor;r->dir=remover(r->dir,s->valor);
  }
  return r;}`,
  "e2-rotacoes": `${T}
No*rot_esq(No*x){No*y=x->dir;x->dir=y->esq;y->esq=x;return y;}
No*rot_dir(No*y){No*x=y->esq;y->esq=x->dir;x->dir=y;return x;}`,
  "e2-heap-ops": `#include <stdio.h>
typedef struct{int v[1000];int n;}Heap;
void heap_inserir(Heap*h,int x){int i=h->n++;h->v[i]=x;while(i>0){int p=(i-1)/2;if(h->v[p]<=h->v[i])break;int t=h->v[p];h->v[p]=h->v[i];h->v[i]=t;i=p;}}
int heap_remover(Heap*h){int top=h->v[0];h->v[0]=h->v[--h->n];int i=0;for(;;){int l=2*i+1,r=l+1,m=i;if(l<h->n&&h->v[l]<h->v[m])m=l;if(r<h->n&&h->v[r]<h->v[m])m=r;if(m==i)break;int t=h->v[i];h->v[i]=h->v[m];h->v[m]=t;i=m;}return top;}`,
  "e2-heapsort": S(`static void desce(int*v,int n,int i){for(;;){int l=2*i+1,r=l+1,m=i;if(l<n&&v[l]>v[m])m=l;if(r<n&&v[r]>v[m])m=r;if(m==i)return;int t=v[i];v[i]=v[m];v[m]=t;i=m;}}
void heap_sort(int*v,int n){for(int i=n/2-1;i>=0;i--)desce(v,n,i);for(int e=n-1;e>0;e--){int t=v[0];v[0]=v[e];v[e]=t;desce(v,e,0);}}`),
  "e2-fila-prioridade": `${H}static int hp[300001];static int n=0;
static void sobe(int i){while(i>0){int p=(i-1)/2;if(hp[p]<=hp[i])break;int t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}
static void desce(int i){for(;;){int l=2*i+1,r=l+1,m=i;if(l<n&&hp[l]<hp[m])m=l;if(r<n&&hp[r]<hp[m])m=r;if(m==i)return;int t=hp[i];hp[i]=hp[m];hp[m]=t;i=m;}}
int main(void){int q;long long s=0;scanf("%d",&q);while(q--){char op[4];scanf("%3s",op);if(op[0]=='I'){int x;scanf("%d",&x);hp[n]=x;sobe(n++);}else if(n>0){s+=hp[0];hp[0]=hp[--n];desce(0);}}printf("%lld\\n",s);return 0;}`,
  "e2-mergesort": S(`void merge_sort(int*v,int n){if(n<2)return;int m=n/2;merge_sort(v,m);merge_sort(v+m,n-m);int*a=malloc(n*sizeof(int));int i=0,j=m,k=0;while(i<m&&j<n)a[k++]=v[i]<=v[j]?v[i++]:v[j++];while(i<m)a[k++]=v[i++];while(j<n)a[k++]=v[j++];for(k=0;k<n;k++)v[k]=a[k];free(a);}`),
  "e2-quicksort": S(`void quick_sort(int*v,int n){if(n<2)return;int p=v[n/2],i=0,j=n-1;while(i<=j){while(v[i]<p)i++;while(v[j]>p)j--;if(i<=j){int t=v[i];v[i]=v[j];v[j]=t;i++;j--;}}quick_sort(v,j+1);quick_sort(v+i,n-i);}`),
  "e2-ordenar-200k": `${H}static int cmp(const void*a,const void*b){int x=*(const int*)a,y=*(const int*)b;return (x>y)-(x<y);}
static int v[200001];
int main(void){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&v[i]);qsort(v,n,sizeof(int),cmp);long long s=0;for(int i=0;i<n;i++)s=(s+(long long)(i+1)*v[i]%1000000007LL)%1000000007LL;printf("%lld\\n",s);return 0;}`,
  "e2-counting": S(`void counting_sort(int*v,int n){int c[100]={0};for(int i=0;i<n;i++)c[v[i]]++;int k=0;for(int x=0;x<100;x++)while(c[x]-->0)v[k++]=x;}`),
  "e2-hash-enc": `#include <stdio.h>\n#include <stdlib.h>\n#define B 7
typedef struct No{int chave;struct No*prox;}No;typedef struct{No*balde[B];}Tabela;
void inserir(Tabela*t,int c){int b=c%B;for(No*p=t->balde[b];p;p=p->prox)if(p->chave==c)return;No*n=malloc(sizeof(No));n->chave=c;n->prox=t->balde[b];t->balde[b]=n;}
int buscar(const Tabela*t,int c){for(No*p=t->balde[c%B];p;p=p->prox)if(p->chave==c)return 1;return 0;}`,
  "e2-hash-aberto": `#include <stdio.h>\n#define M 11
int inserir(int*t,int c){int i=c%M;for(int k=0;k<M;k++){int j=(i+k)%M;if(t[j]==c)return 1;if(t[j]==-1){t[j]=c;return 1;}}return 0;}
int buscar(const int*t,int c){int i=c%M;for(int k=0;k<M;k++){int j=(i+k)%M;if(t[j]==c)return j;if(t[j]==-1)return -1;}return -1;}`,
  "e2-soma-par": `${H}static int cmp(const void*a,const void*b){long long x=*(const long long*)a,y=*(const long long*)b;return (x>y)-(x<y);}
static long long v[200001];
int main(void){int n;long long s;scanf("%d %lld",&n,&s);for(int i=0;i<n;i++)scanf("%lld",&v[i]);qsort(v,n,sizeof(long long),cmp);
int a=0,b=n-1,ok=0;while(a<b){long long t=v[a]+v[b];if(t==s){ok=1;break;}if(t<s)a++;else b--;}puts(ok?"SIM":"NAO");return 0;}`,
  "e2-bfs": `#include <stdio.h>\n#define MAXV 50
void bfs(int n,int adj[MAXV][MAXV],int origem,int*dist){int q[MAXV],a=0,b=0;for(int i=0;i<n;i++)dist[i]=-1;dist[origem]=0;q[b++]=origem;
while(a<b){int u=q[a++];for(int v=0;v<n;v++)if(adj[u][v]&&dist[v]==-1){dist[v]=dist[u]+1;q[b++]=v;}}}`,
  "e2-componentes": `${H}static int adj[101][101],vis[101],n;
static void dfs(int u){vis[u]=1;for(int v=1;v<=n;v++)if(adj[u][v]&&!vis[v])dfs(v);}
int main(void){int m,u,v,c=0;scanf("%d %d",&n,&m);while(m--){scanf("%d %d",&u,&v);adj[u][v]=adj[v][u]=1;}
for(int i=1;i<=n;i++)if(!vis[i]){c++;dfs(i);}printf("%d\\n",c);return 0;}`,
  "e2-topologica": `${H}int main(void){int n,m,u,v;static int adj[101][101],g[101],done[101];scanf("%d %d",&n,&m);
while(m--){scanf("%d %d",&u,&v);if(!adj[u][v]){adj[u][v]=1;g[v]++;}}
int ord[101],k=0;
for(int it=0;it<n;it++){int p=0;for(int x=1;x<=n;x++)if(!done[x]&&g[x]==0){p=x;break;}
 if(!p){puts("CICLO");return 0;}
 done[p]=1;ord[k++]=p;for(int y=1;y<=n;y++)if(adj[p][y])g[y]--;}
for(int i=0;i<k;i++)printf(i?" %d":"%d",ord[i]);putchar(10);return 0;}`,
  "e2-dijkstra": `${H}int main(void){int n,m,u,v,w;static long long g[101][101],d[101];static int done[101];scanf("%d %d",&n,&m);
for(int i=1;i<=n;i++){d[i]=-1;for(int j=1;j<=n;j++)g[i][j]=-1;}
while(m--){scanf("%d %d %d",&u,&v,&w);if(g[u][v]<0||w<g[u][v]){g[u][v]=g[v][u]=w;}}
d[1]=0;
for(int it=0;it<n;it++){int p=0;for(int x=1;x<=n;x++)if(!done[x]&&d[x]>=0&&(p==0||d[x]<d[p]))p=x;
 if(!p)break;done[p]=1;
 for(int y=1;y<=n;y++)if(g[p][y]>=0&&(d[y]<0||d[p]+g[p][y]<d[y]))d[y]=d[p]+g[p][y];}
for(int i=1;i<=n;i++)printf(i>1?" %lld":"%lld",d[i]);putchar(10);return 0;}`,
};
