// Simulates the approved test rules with made-up students. README.md explains the options and the output.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 290
#define ME 6000
#define DIE(m) {printf("RULE BROKEN: %s\n",m);exit(1);}
static int f[N],t1[N],t2[N];static unsigned long long s=88172645463325252ULL;
static double U(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>11)*(1.0/9007199254740992.0);}
static double G(){return sqrt(-2*log(U()+1e-300))*cos(6.283185307*U());}
static int A[ME],B[ME],WN[ME],TT[ME],ne,W[N],H[N],LP[N],TS[N],LS[N],ts[6],tp[6],mp[6],fs[10],fp[10],af[10],at[6],ts1[6],tp1[6];static double MS[ME],ratio[ME],g[N],d[N];
static char in[N],used[N],seen[N],held[N],out[N];static int met_[N][N],T,nold,ndistinct;
static void codeof(int*a,int*tp,int*ts,int*mp){for(int i=0;i<6;i++)a[i]=i;for(int i=0;i<6;i++)for(int j=i+1;j<6;j++){int x=a[i],y=a[j],b;long l=(long)tp[y]*ts[x],r=(long)tp[x]*ts[y];
 if(!tp[y]&&!tp[x])b=y<x;else if(!tp[y])b=0;else if(!tp[x])b=1;else if(l!=r)b=l>r;else if(tp[y]!=tp[x])b=tp[y]>tp[x];else if(mp[y]!=mp[x])b=mp[y]>mp[x];else b=y<x;if(b){a[i]=y;a[j]=x;}}}
static void bt(){for(int i=0;i<N;i++)g[i]=1;for(int it=0;it<5000;it++){for(int i=0;i<N;i++)if(H[i])d[i]=2/(g[i]+1);for(int i=0;i<ne;i++){double y=1/(g[A[i]]+g[B[i]]);d[A[i]]+=y;d[B[i]]+=y;}double mx=0;for(int i=0;i<N;i++)if(H[i]){double x=(W[i]+1)/d[i],c=fabs(x-g[i])/g[i];if(c>mx)mx=c;g[i]=x;}if(mx<1e-6)break;}}
static int above(int a,int b){double x=round(g[a]*1e4),y=round(g[b]*1e4);if(x!=y)return x>y;if(W[a]!=W[b])return W[a]>W[b];return LP[a]>LP[b];}
static int same(int a,int b){return t1[a]==t1[b]||t1[a]==t2[b]||t2[a]==t1[b]||t2[a]==t2[b];}
#define NEW(i) (in[i]&&!seen[i]&&!used[i])
#define PICK(c) {int k=0;o=-1;for(int i=0;i<N;i++)if(NEW(i)&&(c)&&U()*(++k)<1)o=i;}
static int differ(){int o=-1,bf=1<<30,bs=1<<30,k=0;for(int i=0;i<N;i++)if(NEW(i)&&af[f[i]]<bf)bf=af[f[i]];for(int i=0;i<N;i++)if(NEW(i)&&af[f[i]]==bf){int v=at[t1[i]]+at[t2[i]];if(v<bs){bs=v;k=0;}if(v==bs&&U()*(++k)<1)o=i;}return o;}
static int fav(){int a[6],o,q[10],y6[6]={0},t3[10]={0};codeof(a,tp,ts,mp);for(int i=0;i<3;i++)y6[a[i]]=tp[a[i]]>0;for(int i=0;i<10;i++)q[i]=i;
 for(int i=0;i<10;i++)for(int j=i+1;j<10;j++){int x=q[i],y=q[j];long l=(long)fp[y]*fs[x],r=(long)fp[x]*fs[y];if(fp[y]>fp[x]||(fp[y]==fp[x]&&(l>r||(l==r&&y<x)))){q[i]=y;q[j]=x;}}
 for(int i=0;i<3;i++)t3[q[i]]=fp[q[i]]>0;PICK(y6[t1[i]]&&y6[t2[i]]&&t3[f[i]]);if(o<0)PICK(y6[t1[i]]&&y6[t2[i]]);return o;}
#define OK(i) (in[i]&&!held[i]&&!out[i]&&i!=cur)
static int favrep(int cur){int b=-1;for(int i=0;i<N;i++)if(OK(i)&&!used[i]&&W[i]&&!(cur>=0&&met_[cur][i])&&(b<0||(TS[i]!=TS[b]?TS[i]<TS[b]:above(i,b))))b=i;return b;}
static int closerep(int cur){for(int e=nold-1;e>=0;e--)if(ratio[e]>1.4){int l=WN[e]==A[e]?B[e]:A[e];if(LS[l]==2*e+(l==B[e])&&OK(l)&&!used[l]&&!(cur>=0&&met_[cur][l]))return l;}return -1;}
static int around(int cur){int b=-1;for(int i=0;i<N;i++)if(OK(i)&&seen[i]+used[i]&&!(cur>=0&&met_[cur][i])&&(b<0||LS[i]<LS[b]))b=i;if(b<0&&cur>=0)for(int i=0;i<N;i++)if(OK(i)&&met_[cur][i]&&met_[cur][i]!=T&&(b<0||met_[cur][i]<met_[cur][b]||(met_[cur][i]==met_[cur][b]&&LS[i]<LS[b])))b=i;return b;}
int main(int c,char**v){int S=atoi(v[1]),L=atoi(v[2]),sc=(int)strtol(v[3],0,0),nfirst=c>7?atoi(v[7]):9,kd=atoi(v[4]);double s2=atof(v[5]);int BASE=c>6&&v[6][0]==98;int last[4]={1,2,3,6};FILE*q=fopen("m.txt","r");for(int i=0;i<N;i++)if(fscanf(q,"%d%d%d",f+i,t1+i,t2+i)!=3)return 1;
 double kt[]={.75,.4,.75},kf[]={.6,.3,.6},ks[]={1.7,1.7,.8};int nin=0;for(int i=0;i<N;i++){in[i]=sc==0||(sc>>f[i]&1);nin+=in[i];}
 double R[7][16]={{0}};long rounds=0,oldpair=0,pl=0,ended=0,shown=0,reps=0;
 for(int z=0;z<S;z++){double w[6],fw[10],u[N];for(int i=0;i<6;i++)w[i]=G();for(int i=0;i<10;i++)fw[i]=G();for(int i=0;i<N;i++)u[i]=kt[kd]*(w[t1[i]]+s2*w[t2[i]])+kf[kd]*fw[f[i]]+.6*G();
  int rk[N];for(int i=0;i<N;i++){rk[i]=0;for(int j=0;j<N;j++)rk[i]+=in[j]&&u[j]>u[i];}
  double fr[6]={0};int fn[6]={0};for(int i=0;i<N;i++)if(in[i]){double x=0;for(int j=0;j<N;j++)if(in[j]&&j!=i)x+=1/(1+exp(-ks[kd]*(u[i]-u[j])));fr[t1[i]]+=x/(nin-1);fr[t2[i]]+=x/(nin-1);fn[t1[i]]++;fn[t2[i]]++;}
  int fc[6]={0,1,2,3,4,5},tc[6]={0,1,2,3,4,5};for(int i=0;i<6;i++)fr[i]=fn[i]?fr[i]/fn[i]:-1;for(int i=0;i<6;i++)for(int j=i+1;j<6;j++){if(fr[fc[j]]>fr[fc[i]]){int y=fc[i];fc[i]=fc[j];fc[j]=y;}if(w[tc[j]]>w[tc[i]]){int y=tc[i];tc[i]=tc[j];tc[j]=y;}}
  ne=0;
#define Z(x) memset(x,0,sizeof x)
  Z(W);Z(H);Z(TS);Z(LS);Z(seen);Z(ts);Z(tp);Z(mp);Z(fs);Z(fp);Z(af);Z(at);Z(met_);Z(LP);Z(ts1);Z(tp1);
  for(T=1;T<=6;T++){Z(used);Z(held);Z(out);for(int i=0;i<N;i++)in[i]=sc==0||T>nfirst||(sc>>f[i]&1);nold=ne;int P[4],np=0;bt();
   if(!BASE&&T>=3&&L>=15){char tk[N]={0};while(np<4){int b=-1;for(int i=0;i<N;i++)if(in[i]&&W[i]&&!tk[i]&&(b<0||above(i,b)))b=i;if(b<0)break;tk[b]=1;int bad=0;for(int j=0;j<np;j++)bad|=met_[P[j]][b]>0;if(!bad)P[np++]=b;}if(np==4)for(int j=0;j<4;j++)held[P[j]]=1;}
   int po=np==4,op=nold<15?(int)floor(.35*L+.5):0,arr=0,turn=0,cur=-1,lw=-1,st=0,credit=po?4:0,rc=0,r;pl+=po;
   for(r=0;r<L;r++){int left=po?r-(L-3):-1,o=-1;
    if(left==0){memset(held,0,N);cur=P[3];o=P[2];st=0;arr+=2;reps+=2;}else if(left>0){o=P[2-left];arr++;reps++;}
    else{int need=cur<0?2:1,base=cur>=0?cur:lw;for(int n=0;n<need;n++){int x=-1;arr++;if(BASE){int k=0;for(int i=0;i<N;i++)if(OK(i)&&!used[i]&&!(cur>=0&&met_[cur][i])&&U()*(++k)<1)x=i;}int rep=!BASE&&T>1&&arr%5==0,wild=!BASE&&T>1&&arr%10==8;if(rep&&credit){credit--;rep=0;}
      if(rep){rc++;if(rc%2==0)x=closerep(cur);if(x<0)x=favrep(cur);if(x>=0){reps++;if(!seen[x]||used[x]||held[x])DIE("repeat");}}
      if(x<0&&wild){int o;PICK(1);x=o;}
      if(x<0&&!BASE){if(r<op)x=differ();else{int k=turn++%3;if(k==1){int o,y=base>=0?base:cur;if(y<0)DIE("cousin of nobody");PICK(f[i]==f[y]&&same(y,i));x=o;}else if(k==2)x=fav();if(x<0)x=differ();}}
      if(x<0)x=around(cur);
      if(x<0){cur=-1;o=-1;break;}
      if(!in[x]||held[x]||out[x])DIE("not allowed");
      if(!used[x]){used[x]=1;TS[x]++;af[f[x]]++;at[t1[x]]++;at[t2[x]]++;}LS[x]=2*ne;if(cur<0)cur=x;else o=x;}}
    if(o<0||cur<0){ended++;break;}
    if(!used[cur]){used[cur]=1;TS[cur]++;}if(!used[o]){used[o]=1;TS[o]++;af[f[o]]++;at[t1[o]]++;at[t2[o]]++;}
    if(met_[cur][o]==T)DIE("matchup twice in a test");if(met_[cur][o])oldpair++;met_[cur][o]=met_[o][cur]=T;
    int win=U()<1/(1+exp(-ks[kd]*(u[cur]-u[o])))?cur:o;MS[ne]=(1+1.2*exp(-fabs(u[cur]-u[o])/.6))*exp(.35*G());int xx[2]={cur,o};
    for(int i=0;i<2;i++){int x=xx[i];ts[t1[x]]++;ts[t2[x]]++;ts1[t1[x]]+=2;ts1[t2[x]]++;fs[f[x]]++;H[x]++;LS[x]=2*ne+i;}
    tp[t1[win]]++;tp[t2[win]]++;tp1[t1[win]]+=2;tp1[t2[win]]++;mp[t1[win]]++;fp[f[win]]++;W[win]++;LP[win]=ne;A[ne]=cur;B[ne]=o;WN[ne]=win;TT[ne]=T;ne++;rounds++;
    st=win==cur&&left!=0?st+1:1;cur=win;if(st>5)DIE("six in a row");if(st==5){out[cur]=1;lw=cur;cur=-1;st=0;}}
   {static double y[2000];int k=ne-nold;for(int i=0;i<k;i++)y[i]=MS[nold+i];for(int i=1;i<k;i++){double x=y[i];int j=i;while(j&&y[j-1]>x){y[j]=y[j-1];j--;}y[j]=x;}double md=k?(k%2?y[k/2]:(y[k/2]+y[k/2-1])/2):1;for(int i=nold;i<ne;i++)ratio[i]=MS[i]/md;}
   for(int i=0;i<N;i++){shown+=used[i];if(used[i])seen[i]=1;}
   if(T>3&&T<6)continue;
   bt();int a[6],a2[6],nt=0;codeof(a,tp,ts,mp);codeof(a2,tp1,ts1,mp);for(int i=0;i<6;i++)nt+=tp[i]>0;double*X=R[T];
   int h=0,h2=0,hf=0,ord=1;for(int i=0;i<3;i++){if(i>=nt)continue;for(int j=0;j<3;j++){h+=a[i]==tc[j];hf+=a[i]==fc[j];}ord&=a[i]==tc[i];}for(int i=0;i<3;i++)for(int j=0;j<3;j++)h2+=a2[i]==tc[j];
   X[0]+=h==3;X[1]+=h>=2;X[2]+=h==3&&ord;X[3]+=hf==3;X[4]+=h2==3;int topin=0;for(int i=0;i<3&&i<nt;i++)topin|=a[i]==tc[0];X[5]+=topin;
   int hc=0;for(int i=0;i<3;i++)for(int j=0;j<3;j++)hc+=fc[i]==tc[j];X[6]+=hc==3;
   if(nt>3)X[7]+=(long)(tp[a[3]]+1)*ts[a[2]]>=(long)tp[a[2]]*ts[a[3]];X[8]+=nt<3;
   char tk[N]={0};int first=-1;for(int m=0;m<5;m++){int b=-1;for(int i=0;i<N;i++)if(W[i]&&!tk[i]&&(b<0||above(i,b)))b=i;if(b<0)break;if(!m)first=b;tk[b]=1;X[9]+=rk[b]<5;X[10]+=rk[b]<nin/10;}
   int bs=-1;for(int i=0;i<N;i++){X[11]+=H[i]&&rk[i]<5;if(H[i]&&(bs<0||rk[i]<rk[bs]))bs=i;}X[12]+=tk[bs];X[13]+=first==bs;}}
 printf("L%d scope%d(%d) kind%d s2=%.1f | tests/student playoff %.2f, majors/test %.1f, repeats/test %.1f, old matchup %.3f%% of rounds, ended early %.2f%%\n",L,sc,nin,kd,s2,(double)pl/S,(double)shown/S/6,(double)reps/S/6,100.*oldpair/rounds,100.*ended/S/6);
 for(int k=0;k<4;k++){double*X=R[last[k]];printf("  T%d all3 %.0f two+ %.0f order %.0f topletter %.0f | =full comparison %.0f (that itself all3 %.0f) | half-weight all3 %.0f | gray %.0f 2letter %.1f || top5 listed %.0f came up %.0f, list in best10%% %.0f, best seen in list %.0f, is #1 %.0f\n",last[k],100*X[0]/S,100*X[1]/S,100*X[2]/S,100*X[5]/S,100*X[3]/S,100*X[6]/S,100*X[4]/S,100*X[7]/S,100*X[8]/S,20*X[9]/S,20*X[11]/S,20*X[10]/S,100*X[12]/S,100*X[13]/S);}}
