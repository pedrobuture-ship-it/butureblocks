const H = "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n";
/** Soluções corretas porém lentas: o teste prova que o limite de tempo as reprova. */
export const SLOW: Record<string, string> = {
  "e2-fila-prioridade": `${H}static int a[300001];static int n=0;
int main(void){int q;long long s=0;scanf("%d",&q);while(q--){char op[4];scanf("%3s",op);if(op[0]=='I'){int x;scanf("%d",&x);a[n++]=x;}
else if(n>0){int m=0;for(int i=1;i<n;i++)if(a[i]<a[m])m=i;s+=a[m];a[m]=a[--n];}}printf("%lld\\n",s);return 0;}`,
  "e2-ordenar-200k": `${H}static int v[200001];
int main(void){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&v[i]);
for(int i=1;i<n;i++){int x=v[i],j=i-1;while(j>=0&&v[j]>x){v[j+1]=v[j];j--;}v[j+1]=x;}
long long s=0;for(int i=0;i<n;i++)s=(s+(long long)(i+1)*v[i]%1000000007LL)%1000000007LL;printf("%lld\\n",s);return 0;}`,
  "e2-soma-par": `${H}static long long v[200001];
int main(void){int n;long long s;scanf("%d %lld",&n,&s);for(int i=0;i<n;i++)scanf("%lld",&v[i]);
int ok=0;for(int i=0;i<n&&!ok;i++)for(int j=i+1;j<n;j++)if(v[i]+v[j]==s){ok=1;break;}puts(ok?"SIM":"NAO");return 0;}`,
  "an-fib-memo": `${H}long long fib(int n){return n<3?1:fib(n-1)+fib(n-2);}
int main(void){int n;scanf("%d",&n);printf("%lld\\n",fib(n));return 0;}`,
  "an-kadane": `${H}static int v[200001];
int main(void){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&v[i]);long long best=v[0];
for(int i=0;i<n;i++){long long s=0;for(int j=i;j<n;j++){s+=v[j];if(s>best)best=s;}}printf("%lld\\n",best);return 0;}`,
  "an-potencia": `${H}int main(void){long long a,b,m;scanf("%lld %lld %lld",&a,&b,&m);long long r=1%m;for(long long i=0;i<b;i++)r=r*(a%m)%m;printf("%lld\\n",r);return 0;}`,
};
