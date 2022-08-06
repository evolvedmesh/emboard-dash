import Head from 'next/head';
import React, { Fragment } from 'react';
import NavBar from '../../components/dashboard/NavBar';

export default function Layout(props: any) {

  return (
    <Fragment>
      <Head>
        <title>{'Dashboard'}</title>
        <link 
          rel="icon" 
          href="https://i.ibb.co/rGY17bG/evolvedmesh-transparent.png"/>
      </Head>
      <NavBar/>
      {props.children}
    </Fragment>
  );
}