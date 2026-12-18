//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int rob(vector<int>& nums) {
        int dp[nums.size() + 1];
        int dp1[nums.size() + 1];
        dp[0] = 0;
        dp[1] = nums[0];
        for (int i = 2; i < nums.size(); i++) {
            dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1]);
        }
        dp1[0] = 0;
        dp1[1] = 0;
        for (int i = 2; i <= nums.size(); i++) {
            dp1[i] = max(dp1[i - 1], dp1[i - 2] + nums[i - 1]);
        }
        return max(dp[nums.size() - 1], dp1[nums.size()]);
    }
};