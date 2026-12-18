//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int dp[cost.size() + 1];
        dp[0] = 0;
        dp[1] = 0;
        for (int i = 2; i <= cost.size(); i++) {
            dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
        }
        return dp[cost.size()];
    }
};
int main() {
    Solution s;
    vector<int> cost = {1,100,1,1,1,100,1,1,100,1};
    cout << s.minCostClimbingStairs(cost);
}