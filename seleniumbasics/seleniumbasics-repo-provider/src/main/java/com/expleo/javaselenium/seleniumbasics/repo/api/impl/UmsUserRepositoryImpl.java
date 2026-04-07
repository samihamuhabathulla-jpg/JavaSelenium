package com.expleo.javaselenium.seleniumbasics.repo.api.impl;


import com.expleo.javaselenium.seleniumbasics.repo.api.UmsUserRepository;
import cn.org.thinkcloud.repo.base.service.api.impl.BaseRepositoryImpl;
import org.apache.dubbo.config.annotation.DubboService;
import com.expleo.javaselenium.seleniumbasics.domain.UmsUser;
import com.expleo.javaselenium.seleniumbasics.repo.mapper.UmsUserMapper;

/**
 * @author : zhangqian9158@gmail.com
 */
@DubboService(version = "1.0.0")
public class UmsUserRepositoryImpl extends BaseRepositoryImpl<UmsUserMapper, UmsUser> implements UmsUserRepository {

}
