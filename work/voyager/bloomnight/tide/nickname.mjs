// SPDX-License-Identifier: MIT
// An optional alias, never a login, email address or permanent identity.
export function nickname(raw){
 if(typeof raw!=='string'||raw.length>64)return null
 const value=raw.normalize('NFKC').trim().replace(/ +/g,' ')
 if(!value)return ''
 if(Array.from(value).length>16||!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ・ー_-]*$/u.test(value))return null
 if(/(?:\d[ _-]*){7}|https?|www|管理者|運営|公式|admin|moderator|official|システム|system|[\p{Default_Ignorable_Code_Point}]/iu.test(value))return null
 return value
}
export const tagFor=id=>'#'+id.slice(-8).toUpperCase()
