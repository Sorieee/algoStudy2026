//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int numSquares(int n) {
        vector<int> items;
        for (int i = 1; i * i <= n; i++) {
            items.push_back(i * i);
        }
        int dp[n + 1];
        dp[0] = 1;
        memset(dp, 0, sizeof(dp));
        for (int i = 1; i <= n; i++) {
            int index = lower_bound(items.begin(), items.end(), i) - items.begin();
            if (index == items.size()) {
                index--;
            }
            bool found = false;
            for (int j = index; j >= 0; j--) {
                int cur = items[j];
                int times = 1;
                while (i - cur * times >= 0) {
                    if (dp[i - cur * times] >= 1) {
                        if (dp[i] == 0) {
                            dp[i] = dp[i - cur * times] + times;
                        } else {
                            dp[i] = min(dp[i], dp[i - cur * times] + times);
                        }
                    }
                    times++;
                }

            }
        }
        return dp[n] - 1;
    }
};
int main() {
    Solution s;
    cout << s.numSquares(12) << endl;
}