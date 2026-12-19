long long permutationIterative(int n, int r) {
    if (r < 0 || r > n) {
        return 0;
    }
    long long result = 1;
    for (int i = 0; i <= r - 1; i++) {
        result = result * (n - i);
    }
    return result;
}