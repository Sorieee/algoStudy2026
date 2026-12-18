//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int maxProduct(vector<int>& nums) {
        if (nums.size() == 1) {
            return nums[0];
        }
        int minNum = 1;
        int maxNum = 1;
        int dp[nums.size() + 1][2];
        dp[0][0] = 1;
        dp[0][1] = 1;
        int ans = -0x3ffffff;
        for (int i = 1; i <= nums.size(); i++) {
            dp[i][0] = min(min(dp[i - 1][0] * nums[i - 1], dp[i - 1][1] * nums[i - 1]), nums[i - 1]);
            dp[i][1] = max(max(nums[i - 1], dp[i - 1][1] * nums[i - 1]), dp[i - 1][0] * nums[i - 1]);
            ans = max(ans, dp[i][1]);
        }
        return ans;
    }
};