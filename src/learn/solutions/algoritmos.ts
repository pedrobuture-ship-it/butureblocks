const H = "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n";
export const SOL: Record<string, string> = {
  "m01-first-access": `${H}int main(void){printf("Olá, mundo!\\n");return 0;}`,
  "m02-double": `${H}int main(void){int n;scanf("%d",&n);printf("%d\\n",n*2);return 0;}`,
  "a-media": `${H}int main(void){double a,b;scanf("%lf %lf",&a,&b);printf("%.2f\\n",(a+b)/2);return 0;}`,
  "a-segundos": `${H}int main(void){int s;scanf("%d",&s);printf("%d:%02d:%02d\\n",s/3600,s%3600/60,s%60);return 0;}`,
  "m03-parity": `${H}int main(void){int n;scanf("%d",&n);puts(n%2==0?"PAR":"IMPAR");return 0;}`,
  "a-triangulo": `${H}int main(void){int a,b,c;scanf("%d %d %d",&a,&b,&c);
    if(a<=0||b<=0||c<=0||a+b<=c||a+c<=b||b+c<=a)puts("INVALIDO");
    else if(a==b&&b==c)puts("EQUILATERO");
    else if(a==b||a==c||b==c)puts("ISOSCELES");
    else puts("ESCALENO");
    return 0;}`,
  "a-calculadora": `${H}int main(void){int a,b;char op;scanf("%d %c %d",&a,&op,&b);
    switch(op){case '+':printf("%d\\n",a+b);break;case '-':printf("%d\\n",a-b);break;case '*':printf("%d\\n",a*b);break;
    case '/':if(b==0)puts("ERRO");else printf("%d\\n",a/b);break;default:puts("OPERADOR INVALIDO");}return 0;}`,
  "m04-countdown": `${H}int main(void){int n;scanf("%d",&n);for(int i=n;i>=1;i--)printf("%d\\n",i);puts("FIM");return 0;}`,
  "m05-traffic-sum": `${H}int main(void){int n,x,s=0;scanf("%d",&n);while(n--){scanf("%d",&x);s+=x;}printf("%d\\n",s);return 0;}`,
  "m06-biggest-packet": `${H}int main(void){int n,x,m;scanf("%d %d",&n,&m);for(int i=1;i<n;i++){scanf("%d",&x);if(x>m)m=x;}printf("%d\\n",m);return 0;}`,
  "a-asteriscos": `${H}int main(void){int n;scanf("%d",&n);for(int i=1;i<=n;i++){for(int j=0;j<i;j++)putchar('*');putchar(10);}return 0;}`,
  "a-inverter-vetor": `${H}int main(void){int n,v[100];scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&v[i]);for(int i=n-1;i>=0;i--)printf(i<n-1?" %d":"%d",v[i]);putchar(10);return 0;}`,
  "m08-reverse": `${H}int main(void){char s[101];scanf("%100s",s);for(int i=(int)strlen(s)-1;i>=0;i--)putchar(s[i]);putchar(10);return 0;}`,
  "a-palindromo": `${H}int main(void){char s[101];scanf("%100s",s);int n=(int)strlen(s),ok=1;for(int i=0;i<n/2;i++)if(s[i]!=s[n-1-i])ok=0;puts(ok?"SIM":"NAO");return 0;}`,
  "m11-caesar": `${H}int main(void){int k;char s[101];scanf("%d %100s",&k,s);for(char*p=s;*p;p++)putchar((*p-'a'+k)%26+'a');putchar(10);return 0;}`,
  "a-diagonal": `${H}int main(void){int n,m[10][10],s=0;scanf("%d",&n);for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&m[i][j]);for(int i=0;i<n;i++)s+=m[i][i];printf("%d\\n",s);return 0;}`,
  "m07-factorial": `${H}int main(void){int n;long f=1;scanf("%d",&n);for(int i=2;i<=n;i++)f*=i;printf("%ld\\n",f);return 0;}`,
  "m09-prime": `${H}int main(void){int n,p;scanf("%d",&n);p=n>=2;for(int i=2;i*i<=n;i++)if(n%i==0)p=0;puts(p?"PRIMO":"COMPOSTO");return 0;}`,
  "m10-fibonacci": `${H}int main(void){int n;long a=1,b=1;scanf("%d",&n);for(int i=0;i<n;i++){printf(i?" %ld":"%ld",a);long t=a+b;a=b;b=t;}putchar(10);return 0;}`,
  "a-trocar": `#include <stdio.h>\nvoid trocar(int *a, int *b){int t=*a;*a=*b;*b=t;}`,
  "a-vetor-dinamico": `${H}int main(void){int n;scanf("%d",&n);int*v=malloc(n*sizeof(int));long s=0;for(int i=0;i<n;i++){scanf("%d",&v[i]);s+=v[i];}printf("%ld\\n",s);free(v);return 0;}`,
  "a-aluno-melhor": `${H}typedef struct{char nome[32];double nota;}Aluno;
int main(void){int n;Aluno a[100];scanf("%d",&n);int b=0;for(int i=0;i<n;i++){scanf("%31s %lf",a[i].nome,&a[i].nota);if(a[i].nota>a[b].nota)b=i;}printf("%s %.1f\\n",a[b].nome,a[b].nota);return 0;}`,
  "a-arquivo-contar": `${H}int main(void){FILE*f=fopen("entrada.txt","r");FILE*o=fopen("saida.txt","w");char l[256];int ln=0,w=0;
    while(fgets(l,sizeof l,f)){ln++;for(char*t=strtok(l," \\t\\r\\n");t;t=strtok(NULL," \\t\\r\\n"))w++;}
    fprintf(o,"LINHAS: %d\\nPALAVRAS: %d\\n",ln,w);fclose(f);fclose(o);return 0;}`,
};
