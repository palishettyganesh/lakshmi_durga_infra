
int s[5], top =-1

void push(int x)
{
    s[++top] = x;
}
void pop()
{
    if(top == -1)
         cout<<"Stack is empty";
    else
        top--;
}