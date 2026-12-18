//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int dp[nums.size() + 1];
        dp[0] = 0;
        for (int i = 1; i <= nums.size(); i++) {
            dp[i] = max(nums[i - 1], dp[i - 1] + nums[i - 1]);
        }
        return dp[nums.size()];
    }
};