//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int jump(vector<int>& nums) {
        int maxLen = 0;
        int step = 0;
        for (int i = 0; i < nums.size();) {
            if (maxLen >= nums.size() - 1) {
                break;
            }
            int nextLen = 0;
            while (i <= maxLen) {
                nextLen = max(nextLen, i + nums[i]);
                i++;
            }
            step++;
            maxLen = nextLen;
        }

        return step;
    }
};
int main() {
    Solution s;
    vector<int> nums = {2,3,1,1,4};
    cout << s.jump(nums) << endl;
}