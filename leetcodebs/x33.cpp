//
// Created by Administrator on 2026/12/14.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int l = 0, r = nums.size() - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] > target) {
                if (nums[l] <= nums[r]) {
                    r = mid - 1;
                } else {
                    if (nums[mid] >= nums[l]) {
                        if (target >= nums[l]) {
                            r = mid - 1;
                        } else {
                            l = mid + 1;
                        }
                    } else {
                        r = mid - 1;
                    }

                }
            } else {
                // [mid] < target
                if (nums[l] <= nums[r]) {
                    l = mid + 1;
                } else {
                    if (nums[mid] >= nums[l]) {
                        l = mid + 1;
                    } else {
                        if (target >= nums[l]) {
                            r = mid - 1;
                        } else {
                            l = mid + 1;
                        }
                    }
                }
            }
        }
        return -1;
    }
};

int main() {
    Solution s;
    // vector<int> nums0 = {4,5,6,7,8};
    // cout << s.search(nums0, 8) << endl;

    vector<int> nums = {4,5,6,7,8,1,2,3};
    cout << s.search(nums, 8) << endl;
    vector<int> nums2 = {4,5,6,7,0,1,2};
    cout << s.search(nums2, 0) << endl;
    return 0;
}

