const H = "#include <stdio.h>\n#include <stdlib.h>\n";
const L = (decl: string, body: string) => `${H}int main(void){int n;scanf("%d",&n);long ops=0;${decl}\n${body}\nprintf("%ld\\n",ops);return 0;}`;
export const SOL: Record<string, string> = {
  "an-contar-1": `${H}int main(void){int n;long x=0;scanf("%d",&n);for(int i=1;i<=n;i++){for(int j=i;j<=n;j++){x++;}}printf("%ld\\n",x);return 0;}`,
  "an-busca-linear": `${H}int main(void){int n,x,v,c=0,f=0;scanf("%d %d",&n,&x);for(int i=0;i<n;i++){scanf("%d",&v);if(!f){c++;if(v==x)f=1;}}printf("%d\\n",c);return 0;}`,
  "an-chamadas": `${H}long chamadas=0;
void f(int n){chamadas++;if(n<=1)return;f(n/2);f(n-n/2);}
int main(void){int n;scanf("%d",&n);f(n);printf("%ld\\n",chamadas);return 0;}`,
  "an-fib-memo": `${H}int main(void){int n;long long a=1,b=1;scanf("%d",&n);for(int i=3;i<=n;i++){long long t=a+b;a=b;b=t;}printf("%lld\\n",b);return 0;}`,
  "an-kadane": `${H}static int v[200001];
int main(void){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&v[i]);long long best=v[0],cur=0;
for(int i=0;i<n;i++){cur=cur+v[i]>v[i]?cur+v[i]:v[i];if(cur>best)best=cur;}printf("%lld\\n",best);return 0;}`,
  "an-vetor-dinamico": `${H}int main(void){int n;long long cap=1,sz=0,cop=0;scanf("%d",&n);for(int i=0;i<n;i++){if(sz==cap){cop+=sz;cap*=2;}sz++;}printf("%lld\\n",cop);return 0;}`,
  "an-potencia": `${H}int main(void){long long a,b,m;scanf("%lld %lld %lld",&a,&b,&m);long long r=1%m;a%=m;while(b>0){if(b&1)r=r*a%m;a=a*a%m;b>>=1;}printf("%lld\\n",r);return 0;}`,
  "an-lab-soma": L("", "for(int i=1;i<=n;i++){ops++;}"),
  "an-lab-binaria": L("int ini=0,fim=n-1;", "while(ini<=fim){int meio=ini+(fim-ini)/2;ops++;ini=meio+1;}"),
  "an-lab-selecao": L("", "for(int i=0;i<n-1;i++){for(int j=i+1;j<n;j++){ops++;}}"),
  "an-lab-merge": `${H}long ops=0;
void custo(int n){if(n<2)return;int m=n/2;custo(m);custo(n-m);ops+=n;}
int main(void){int n;scanf("%d",&n);custo(n);printf("%ld\\n",ops);return 0;}`,
  "an-lab-matriz": L("", "for(int i=0;i<n;i++){for(int j=0;j<n;j++){for(int k=0;k<n;k++){ops++;}}}"),
  "an-lab-fib": `${H}long ops=0;
long fib(int n){ops++;if(n<2)return n;return fib(n-1)+fib(n-2);}
int main(void){int n;scanf("%d",&n);fib(n);printf("%ld\\n",ops);return 0;}`,
};
